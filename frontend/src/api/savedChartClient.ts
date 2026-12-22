import { KpChartRequest } from "./kpClient";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

export type SavedChart = {
  id: string;
  user_id: string;
  title: string;
  person_name: string | null;
  birth_datetime: KpChartRequest["birth_datetime"];
  location: Required<KpChartRequest["location"]>;
  settings: KpChartRequest["settings"];
  computed_snapshot: Record<string, unknown> | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type SavedChartCreatePayload = {
  title: string;
  person_name?: string | null;
  birth_datetime: KpChartRequest["birth_datetime"];
  location: KpChartRequest["location"];
  settings: KpChartRequest["settings"];
  computed_snapshot?: Record<string, unknown> | null;
  notes?: string | null;
};

export type SavedChartUpdatePayload = {
  title?: string;
};

async function requestJson<T>(
  path: string,
  token: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init?.headers
    }
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export function createSavedChart(
  token: string,
  payload: SavedChartCreatePayload
): Promise<SavedChart> {
  return requestJson<SavedChart>("/api/saved-charts", token, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function listSavedCharts(token: string): Promise<SavedChart[]> {
  return requestJson<SavedChart[]>("/api/saved-charts", token);
}

export function deleteSavedChart(
  token: string,
  chartId: string
): Promise<void> {
  return requestJson<void>(`/api/saved-charts/${chartId}`, token, {
    method: "DELETE"
  });
}

export function updateSavedChart(
  token: string,
  chartId: string,
  payload: SavedChartUpdatePayload
): Promise<SavedChart> {
  return requestJson<SavedChart>(`/api/saved-charts/${chartId}`, token, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}
