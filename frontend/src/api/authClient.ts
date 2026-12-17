const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

export type User = {
  id: string;
  display_name: string;
  email: string;
  phone_number: string | null;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
};

export type SignupPayload = {
  display_name: string;
  email: string;
  password: string;
  phone_number?: string | null;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type AuthTokenResponse = {
  access_token: string;
  token_type: "bearer";
  user: User;
};

async function requestJson<T>(
  path: string,
  init?: RequestInit,
  token?: string | null
): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function signup(payload: SignupPayload): Promise<AuthTokenResponse> {
  return requestJson<AuthTokenResponse>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function login(payload: LoginPayload): Promise<AuthTokenResponse> {
  return requestJson<AuthTokenResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function getMe(token: string): Promise<User> {
  return requestJson<User>("/api/auth/me", undefined, token);
}

export async function logout(token?: string | null): Promise<void> {
  await requestJson<{ status: string }>(
    "/api/auth/logout",
    { method: "POST" },
    token
  );
}
