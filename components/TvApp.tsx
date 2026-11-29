"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, tvApi, type TvStatusResponse } from "@/lib/client/api";
import { RemoteScreen } from "./RemoteScreen";
import { SetupScreen } from "./SetupScreen";

const POLL_MS = 4000;

export function TvApp() {
  const [status, setStatus] = useState<TvStatusResponse | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setStatus(await tvApi.status());
      setServerError(null);
    } catch (error) {
      setServerError(error instanceof ApiError ? error.message : "Cannot reach the remote server.");
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(() => void refresh(), 0);
    const timer = setInterval(() => void refresh(), POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [refresh]);

  if (!status) {
    return (
      <main className="flex flex-1 items-center justify-center px-6 text-center text-zinc-400">
        {serverError ?? "Loading…"}
      </main>
    );
  }

  return (
    <>
      {serverError ? (
        <p role="alert" className="bg-red-600 px-4 py-2 text-center text-sm text-white">
          {serverError}
        </p>
      ) : null}
      {status.paired ? (
        <RemoteScreen status={status} onStatusChange={refresh} />
      ) : (
        <SetupScreen status={status} onChange={refresh} />
      )}
    </>
  );
}
