export const API_BROWSER_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const API_SERVER_URL =
  process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split(";").map((item) => item.trim());
  const prefix = `${name}=`;
  const row = parts.find((item) => item.startsWith(prefix));
  return row ? decodeURIComponent(row.slice(prefix.length)) : null;
}

async function parseError(path: string, response: Response): Promise<ApiError> {
  let message = `API ${path} failed: ${response.status}`;
  try {
    const data = (await response.json()) as { detail?: unknown };
    if (typeof data.detail === "string") message = data.detail;
    else if (Array.isArray(data.detail) && data.detail[0]) message = String(data.detail[0]);
  } catch {
    // Если тело ответа не JSON, остаётся сообщение со статусом.
  }
  return new ApiError(response.status, message);
}

export async function ensureCsrf(): Promise<void> {
  if (getCookie("risk_csrftoken")) return;
  await fetch(`${API_BROWSER_URL}/api/v1/auth/csrf`, { credentials: "include", cache: "no-store" });
}

export async function apiGet<T>(
  path: string,
  init?: RequestInit & { server?: boolean },
): Promise<T> {
  const base = init?.server ? API_SERVER_URL : API_BROWSER_URL;
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init?.headers,
    },
    credentials: "include",
  });
  if (!response.ok) {
    throw await parseError(path, response);
  }
  return (await response.json()) as T;
}

export async function apiSend<T>(
  path: string,
  options: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
): Promise<T> {
  await ensureCsrf();
  const csrf = getCookie("risk_csrftoken");
  const response = await fetch(`${API_BROWSER_URL}${path}`, {
    method: options.method ?? "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(csrf ? { "X-CSRFToken": csrf } : {}),
      ...options.headers,
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  if (!response.ok) {
    throw await parseError(path, response);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export type HealthResponse = { status: string };

export async function fetchHealth(): Promise<HealthResponse> {
  return apiGet<HealthResponse>("/api/v1/health", {
    server: true,
    cache: "no-store",
    signal: AbortSignal.timeout(3000),
  });
}
