from collections.abc import Generator, Iterator
from contextlib import contextmanager
from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from fastapi.testclient import TestClient

from app.auth.security import create_access_token, hash_password
from app.db.models import User
from app.db.session import get_db
from app.main import app


class ScalarResult:
    def __init__(self, value: User | None) -> None:
        self.value = value

    def scalar_one_or_none(self) -> User | None:
        return self.value


class FakeSession:
    def __init__(self) -> None:
        self.users_by_id: dict[UUID, User] = {}
        self.users_by_email: dict[str, User] = {}

    def execute(self, statement: Any) -> ScalarResult:
        where_criteria = getattr(statement, "_where_criteria", ())
        for criterion in where_criteria:
            right = getattr(criterion, "right", None)
            value = getattr(right, "value", None)
            if isinstance(value, str):
                return ScalarResult(self.users_by_email.get(value))
        return ScalarResult(None)

    def add(self, user: User) -> None:
        self.users_by_id[user.id] = user
        self.users_by_email[user.email] = user

    def commit(self) -> None:
        return None

    def refresh(self, user: User) -> None:
        now = datetime.now(UTC)
        if user.created_at is None:
            user.created_at = now
        if user.updated_at is None:
            user.updated_at = now

    def get(self, model: type[User], user_id: UUID) -> User | None:
        if model is not User:
            return None
        return self.users_by_id.get(user_id)


@contextmanager
def auth_client(fake_db: FakeSession) -> Iterator[TestClient]:
    def override_get_db() -> Generator[FakeSession, None, None]:
        yield fake_db

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.pop(get_db, None)


def test_signup_creates_user_and_returns_token() -> None:
    fake_db = FakeSession()

    with auth_client(fake_db) as client:
        response = client.post(
            "/api/auth/signup",
            json={
                "display_name": "  Vijay  ",
                "email": "VIJAY@example.com",
                "password": "password123",
                "phone_number": "  ",
            },
        )

    assert response.status_code == 201
    data = response.json()
    assert data["token_type"] == "bearer"
    assert data["access_token"]
    assert data["user"]["display_name"] == "Vijay"
    assert data["user"]["email"] == "vijay@example.com"
    assert data["user"]["phone_number"] is None
    assert "password" not in data["user"]
    assert "password_hash" not in data["user"]
    assert fake_db.users_by_email["vijay@example.com"].password_hash != "password123"


def test_signup_rejects_duplicate_email() -> None:
    fake_db = FakeSession()

    with auth_client(fake_db) as client:
        first = client.post(
            "/api/auth/signup",
            json={
                "display_name": "Vijay",
                "email": "vijay@example.com",
                "password": "password123",
            },
        )
        second = client.post(
            "/api/auth/signup",
            json={
                "display_name": "Vijay",
                "email": "VIJAY@example.com",
                "password": "password123",
            },
        )

    assert first.status_code == 201
    assert second.status_code == 409


def test_login_returns_token_and_updates_last_login() -> None:
    fake_db = FakeSession()
    user = User(
        id=UUID("00000000-0000-0000-0000-000000000001"),
        display_name="Vijay",
        email="vijay@example.com",
        password_hash=hash_password("password123"),
        is_active=True,
        is_verified=False,
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    fake_db.add(user)

    with auth_client(fake_db) as client:
        response = client.post(
            "/api/auth/login",
            json={"email": "VIJAY@example.com", "password": "password123"},
        )

    assert response.status_code == 200
    data = response.json()
    assert data["access_token"]
    assert data["user"]["email"] == "vijay@example.com"
    assert user.last_login_at is not None


def test_login_rejects_invalid_password() -> None:
    fake_db = FakeSession()
    fake_db.add(
        User(
            id=UUID("00000000-0000-0000-0000-000000000001"),
            display_name="Vijay",
            email="vijay@example.com",
            password_hash=hash_password("password123"),
            is_active=True,
            is_verified=False,
            created_at=datetime.now(UTC),
            updated_at=datetime.now(UTC),
        )
    )

    with auth_client(fake_db) as client:
        response = client.post(
            "/api/auth/login",
            json={"email": "vijay@example.com", "password": "wrong-password"},
        )

    assert response.status_code == 401


def test_me_returns_current_user() -> None:
    fake_db = FakeSession()
    user = User(
        id=UUID("00000000-0000-0000-0000-000000000001"),
        display_name="Vijay",
        email="vijay@example.com",
        password_hash=hash_password("password123"),
        is_active=True,
        is_verified=False,
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    fake_db.add(user)
    token = create_access_token(user.id)

    with auth_client(fake_db) as client:
        response = client.get(
            "/api/auth/me",
            headers={"Authorization": f"Bearer {token}"},
        )

    assert response.status_code == 200
    assert response.json()["email"] == "vijay@example.com"


def test_me_requires_valid_token() -> None:
    fake_db = FakeSession()

    with auth_client(fake_db) as client:
        response = client.get("/api/auth/me")

    assert response.status_code == 401


def test_logout_returns_ok() -> None:
    fake_db = FakeSession()

    with auth_client(fake_db) as client:
        response = client.post("/api/auth/logout")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
