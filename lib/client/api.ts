import type { TvApp, TvKey } from "@/lib/tv/keys";

export interface TvStatusResponse {
  paired: boolean;
  connected: boolean;
  host: string | null;
  phase: "idle" | "pairing" | "awaiting_code" | "connecting" | "ready";
  lastError: string | null;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: { method: "GET" | "POST"; body?: unknown }): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: init?.method ?? "GET",
      headers: init?.body === undefined ? undefined : { "Content-Type": "application/json" },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Cannot reach the remote server. Is `npm run dev` still running?", "NETWORK");
  }
  const data = (await response.json().catch(() => null)) as
    | ({ ok: boolean; error?: string; code?: string } & Record<string, unknown>)
    | null;
  if (!response.ok || !data?.ok) {
    throw new ApiError(data?.error ?? `Request failed (${response.status})`, data?.code ?? "UNKNOWN");
  }
  return data as T;
}

export const tvApi = {
  status: () => call<TvStatusResponse>("/api/tv/status"),
  connect: (host: string) => call<unknown>("/api/tv/connect", { method: "POST", body: { host } }),
  pair: (code: string) => call<unknown>("/api/tv/pair", { method: "POST", body: { code } }),
  key: (key: TvKey) => call<unknown>("/api/tv/key", { method: "POST", body: { key } }),
  power: () => call<unknown>("/api/tv/power", { method: "POST" }),
  text: (text: string, submit: boolean) =>
    call<unknown>("/api/tv/text", { method: "POST", body: { text, submit } }),
  app: (app: TvApp) => call<unknown>("/api/tv/app", { method: "POST", body: { app } }),
  disconnect: (forget: boolean) =>
    call<unknown>("/api/tv/disconnect", { method: "POST", body: { forget } }),
};
