export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";

type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: any;
  cache?: RequestCache;
};

export async function apiFetch<T = unknown>(
  path: string,
  opts: ApiOptions = {}
): Promise<T> {
  const url = `${API_BASE}${path}`;
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(opts.body ? { "Content-Type": "application/json" } : {}),
    ...(opts.headers || {}),
  };
  const res = await fetch(url, {
    method: opts.method || "GET",
    headers,
    credentials: "include",
    cache: opts.cache ?? "no-store",
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  if (!res.ok) {
    let message = `Request failed: ${res.status}`;
    try {
      const err = await res.json();
      message = err?.message || message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  // Return empty as unknown if no content
  if (res.status === 204) return undefined as unknown as T;
  const data = (await res.json()) as T;
  return data;
}
