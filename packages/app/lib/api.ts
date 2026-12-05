// Fetch client for the NestJS API. Requests are same-origin (/api/*), proxied
// by next.config.ts, so cookies set by the API work without CORS.

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) throw new ApiError(res.status, `Erro ${res.status} em ${path}`);
  return res.json() as Promise<T>;
}

export type HealthStatus = { status: "ok" | "down" };

export const api = {
  health: () => apiFetch<HealthStatus>("/health"),
  healthDb: () => apiFetch<HealthStatus>("/health/db"),
};
