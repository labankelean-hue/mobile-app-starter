import { clearTokens, readTokens, type Tokens, writeTokens } from "./tokens";

// The one place that talks HTTP to the Django API. Screens never call fetch: they go through lib/data.
// No endpoint paths live here: they are added to lib/data/api.ts from the backend's OpenAPI contract.

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000";
const TIMEOUT_MS = 15_000;

export class ApiError extends Error {
  constructor(
    public kind: "network" | "timeout" | "unauthorized" | "forbidden" | "not-found" | "validation" | "server" | "cancelled",
    message: string,
    public status?: number,
    public fields?: Record<string, string[]>,
  ) {
    super(message);
  }
}

function kindFor(status: number): ApiError["kind"] {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not-found";
  if (status === 400 || status === 422) return "validation";
  return "server";
}

/** How the access token is renewed; set once by the API data layer, since the path comes from the contract. */
let refresher: ((refresh: string) => Promise<Tokens>) | null = null;
export function setTokenRefresher(fn: (refresh: string) => Promise<Tokens>) {
  refresher = fn;
}

// Many requests can fail with 401 at once: they all wait on one refresh.
let refreshing: Promise<Tokens | null> | null = null;
function refreshOnce(): Promise<Tokens | null> {
  refreshing ??= (async () => {
    try {
      const current = await readTokens();
      if (!current || !refresher) return null;
      const next = await refresher(current.refresh);
      await writeTokens(next);
      return next;
    } catch {
      await clearTokens();
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

export type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined | null>;
  /** TanStack Query's signal, so a screen that goes away cancels its request. */
  signal?: AbortSignal;
  auth?: boolean;
};

export async function request<T>(path: string, options: RequestOptions = {}, retried = false): Promise<T> {
  const { method = "GET", body, query, signal, auth = true } = options;
  const search = Object.entries(query ?? {})
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join("&");
  const url = `${API_BASE_URL}${path}${search ? `?${search}` : ""}`;

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, TIMEOUT_MS);
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort);

  try {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (auth) {
      const tokens = await readTokens();
      if (tokens) headers.Authorization = `Bearer ${tokens.access}`;
    }
    const response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    if (response.status === 401 && auth && !retried && (await refreshOnce())) {
      return request<T>(path, options, true);
    }
    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
      const detail = typeof data?.detail === "string" ? data.detail : "Something went wrong";
      const fields: Record<string, string[]> = {};
      for (const [key, value] of Object.entries(data ?? {})) {
        if (Array.isArray(value)) fields[key] = value.map(String);
      }
      throw new ApiError(kindFor(response.status), detail, response.status, fields);
    }
    return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (timedOut) throw new ApiError("timeout", "The request took too long");
    if (signal?.aborted) throw new ApiError("cancelled", "Cancelled");
    throw new ApiError("network", "No connection");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

/** Retry rule shared by every query: connection trouble and server errors twice, never a refusal. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && !["network", "timeout", "server"].includes(error.kind)) return false;
  return failureCount < 2;
}
