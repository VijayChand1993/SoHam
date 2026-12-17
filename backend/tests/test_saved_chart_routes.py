from collections.abc import Generator, Iterator
from contextlib import contextmanager
from datetime import UTC, datetime
from typing import Any
from uuid import UUID

from fastapi.testclient import TestClient

from app.auth.security import create_access_token, hash_password
from app.db.models import SavedChart, User
from app.db.session import get_db
from app.main import app


class ScalarRows:
    def __init__(self, values: list[SavedChart]) -> None:
        self.values = values

    def all(self) -> list[SavedChart]:
        return self.values


class ExecuteResult:
    def __init__(
        self,
        scalar: User | None = None,
        rows: list[SavedChart] | None = None,
    ) -> None:
        self.scalar = scalar
        self.rows = rows or []

    def scalar_one_or_none(self) -> User | None:
        return self.scalar

    def scalars(self) -> ScalarRows:
        return ScalarRows(self.rows)


class FakeSession:
    def __init__(self) -> None:
        self.users_by_id: dict[UUID, User] = {}
        self.users_by_email: dict[str, User] = {}
        self.charts_by_id: dict[UUID, SavedChart] = {}

    def execute(self, statement: Any) -> ExecuteResult:
        statement_text = str(statement)
        where_criteria = getattr(statement, "_where_criteria", ())

        if "saved_charts" in statement_text:
            user_id = self._first_uuid_value(where_criteria)
            rows = [
                chart
                for chart in self.charts_by_id.values()
                if user_id is not None and chart.user_id == user_id
            ]
            rows.sort(key=lambda chart: chart.updated_at, reverse=True)
            return ExecuteResult(rows=rows)

        for criterion in where_criteria:
            right = getattr(criterion, "right", None)
            value = getattr(right, "value", None)
            if isinstance(value, str):
                return ExecuteResult(scalar=self.users_by_email.get(value))
        return ExecuteResult()

    def add(self, item: User | SavedChart) -> None:
        if isinstance(item, User):
            self.users_by_id[item.id] = item
            self.users_by_email[item.email] = item
            return
        self.charts_by_id[item.id] = item

    def commit(self) -> None:
        return None

    def refresh(self, item: User | SavedChart) -> None:
        now = datetime.now(UTC)
        if item.created_at is None:
            item.created_at = now
        if item.updated_at is None:
            item.updated_at = now
        else:
            item.updated_at = now

    def get(
        self,
        model: type[User] | type[SavedChart],
        item_id: UUID,
    ) -> User | SavedChart | None:
        if model is User:
            return self.users_by_id.get(item_id)
        if model is SavedChart:
            return self.charts_by_id.get(item_id)
        return None

    def delete(self, item: SavedChart) -> None:
        self.charts_by_id.pop(item.id, None)

    def _first_uuid_value(self, criteria: tuple[Any, ...]) -> UUID | None:
        for criterion in criteria:
            right = getattr(criterion, "right", None)
            value = getattr(right, "value", None)
            if isinstance(value, UUID):
                return value
        return None


@contextmanager
def saved_chart_client(fake_db: FakeSession) -> Iterator[TestClient]:
    def override_get_db() -> Generator[FakeSession, None, None]:
        yield fake_db

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as client:
            yield client
    finally:
        app.dependency_overrides.pop(get_db, None)


def make_user(user_id: str, email: str) -> User:
    return User(
        id=UUID(user_id),
        display_name="Vijay",
        email=email,
        password_hash=hash_password("password123"),
        is_active=True,
        is_verified=False,
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )


def make_saved_chart_payload(title: str = "Birth Chart") -> dict[str, Any]:
    return {
        "title": title,
        "person_name": "Vijay",
        "birth_datetime": {
            "year": 1993,
            "month": 4,
            "day": 2,
            "hour": 1,
            "minute": 15,
            "second": 0,
        },
        "location": {
            "name": "Pithoragarh",
            "latitude": 29.418,
            "longitude": 80.207,
            "timezone": 5.5,
        },
        "settings": {
            "ayanamsa_mode": "KP",
            "house_cusp_method": 3,
            "use_true_nodes": False,
            "include_western_planets": False,
        },
        "notes": "  important chart  ",
    }


def auth_headers(user: User) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}


def test_create_saved_chart_uses_authenticated_user() -> None:
    fake_db = FakeSession()
    user = make_user("00000000-0000-0000-0000-000000000001", "vijay@example.com")
    fake_db.add(user)

    with saved_chart_client(fake_db) as client:
        response = client.post(
            "/api/saved-charts",
            json=make_saved_chart_payload("  My Saved Chart  "),
            headers=auth_headers(user),
        )

    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "My Saved Chart"
    assert data["user_id"] == str(user.id)
    assert data["location"]["elevation"] == 0.0
    assert data["notes"] == "important chart"
    assert len(fake_db.charts_by_id) == 1


def test_saved_charts_require_authentication() -> None:
    fake_db = FakeSession()

    with saved_chart_client(fake_db) as client:
        response = client.get("/api/saved-charts")

    assert response.status_code == 401


def test_list_saved_charts_returns_only_current_user_charts() -> None:
    fake_db = FakeSession()
    user = make_user("00000000-0000-0000-0000-000000000001", "vijay@example.com")
    other_user = make_user("00000000-0000-0000-0000-000000000002", "other@example.com")
    fake_db.add(user)
    fake_db.add(other_user)

    own_chart = SavedChart(
        id=UUID("10000000-0000-0000-0000-000000000001"),
        user_id=user.id,
        title="Own",
        birth_datetime=make_saved_chart_payload()["birth_datetime"],
        location=make_saved_chart_payload()["location"],
        settings=make_saved_chart_payload()["settings"],
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    other_chart = SavedChart(
        id=UUID("10000000-0000-0000-0000-000000000002"),
        user_id=other_user.id,
        title="Other",
        birth_datetime=make_saved_chart_payload()["birth_datetime"],
        location=make_saved_chart_payload()["location"],
        settings=make_saved_chart_payload()["settings"],
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    fake_db.add(own_chart)
    fake_db.add(other_chart)

    with saved_chart_client(fake_db) as client:
        response = client.get("/api/saved-charts", headers=auth_headers(user))

    assert response.status_code == 200
    data = response.json()
    assert [chart["title"] for chart in data] == ["Own"]


def test_get_update_delete_saved_chart_for_owner() -> None:
    fake_db = FakeSession()
    user = make_user("00000000-0000-0000-0000-000000000001", "vijay@example.com")
    fake_db.add(user)

    with saved_chart_client(fake_db) as client:
        create_response = client.post(
            "/api/saved-charts",
            json=make_saved_chart_payload(),
            headers=auth_headers(user),
        )
        chart_id = create_response.json()["id"]

        get_response = client.get(
            f"/api/saved-charts/{chart_id}",
            headers=auth_headers(user),
        )
        patch_response = client.patch(
            f"/api/saved-charts/{chart_id}",
            json={"title": "  Updated Chart  ", "notes": "  "},
            headers=auth_headers(user),
        )
        delete_response = client.delete(
            f"/api/saved-charts/{chart_id}",
            headers=auth_headers(user),
        )

    assert get_response.status_code == 200
    assert patch_response.status_code == 200
    assert patch_response.json()["title"] == "Updated Chart"
    assert patch_response.json()["notes"] is None
    assert delete_response.status_code == 204
    assert UUID(chart_id) not in fake_db.charts_by_id


def test_user_cannot_access_another_users_saved_chart() -> None:
    fake_db = FakeSession()
    user = make_user("00000000-0000-0000-0000-000000000001", "vijay@example.com")
    other_user = make_user("00000000-0000-0000-0000-000000000002", "other@example.com")
    fake_db.add(user)
    fake_db.add(other_user)
    chart = SavedChart(
        id=UUID("10000000-0000-0000-0000-000000000001"),
        user_id=other_user.id,
        title="Private Chart",
        birth_datetime=make_saved_chart_payload()["birth_datetime"],
        location=make_saved_chart_payload()["location"],
        settings=make_saved_chart_payload()["settings"],
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
    )
    fake_db.add(chart)

    with saved_chart_client(fake_db) as client:
        get_response = client.get(
            f"/api/saved-charts/{chart.id}",
            headers=auth_headers(user),
        )
        patch_response = client.patch(
            f"/api/saved-charts/{chart.id}",
            json={"title": "Stolen"},
            headers=auth_headers(user),
        )
        delete_response = client.delete(
            f"/api/saved-charts/{chart.id}",
            headers=auth_headers(user),
        )

    assert get_response.status_code == 404
    assert patch_response.status_code == 404
    assert delete_response.status_code == 404
    assert chart.id in fake_db.charts_by_id
