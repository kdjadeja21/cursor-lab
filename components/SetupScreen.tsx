"use client";

import { useState, type FormEvent } from "react";
import { ApiError, tvApi, type TvStatusResponse } from "@/lib/client/api";

interface SetupScreenProps {
  status: TvStatusResponse;
  onChange: () => void;
}

type Tone = "info" | "success" | "error";

export function SetupScreen({ status, onChange }: SetupScreenProps) {
  const [host, setHost] = useState(status.host ?? "");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: Tone; text: string } | null>(
    status.lastError ? { tone: "error", text: status.lastError } : null,
  );
  const [codeRequested, setCodeRequested] = useState(false);

  const awaitingCode = codeRequested || status.phase === "awaiting_code" || status.phase === "connecting";

  async function handleConnect(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage({ tone: "info", text: `Contacting the TV at ${host.trim()}…` });
    try {
      await tvApi.connect(host);
      setCodeRequested(true);
      setCode("");
      setMessage({ tone: "info", text: "A code should now be showing on your TV. Enter it below." });
    } catch (error) {
      setCodeRequested(false);
      setMessage({ tone: "error", text: error instanceof ApiError ? error.message : "Connection failed." });
    } finally {
      setBusy(false);
      onChange();
    }
  }

  async function handlePair(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage({ tone: "info", text: "Pairing…" });
    try {
      await tvApi.pair(code);
      setMessage({ tone: "success", text: "Paired! Loading remote…" });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof ApiError ? error.message : "Pairing failed." });
      if (error instanceof ApiError && error.code !== "INVALID_CODE") {
        setCodeRequested(false);
        setCode("");
      }
    } finally {
      setBusy(false);
      onChange();
    }
  }

  const messageColor: Record<Tone, string> = {
    info: "border-sky-500/40 bg-sky-500/10 text-sky-200",
    success: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
    error: "border-red-500/40 bg-red-500/10 text-red-200",
  };

  const inputClass =
    "w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-lg text-zinc-100 outline-none focus:border-sky-500 disabled:opacity-50";
  const buttonClass =
    "w-full rounded-xl bg-sky-600 px-4 py-3.5 text-lg font-semibold text-white transition active:scale-[0.98] disabled:opacity-50";

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-10">
      <header>
        <h1 className="text-2xl font-bold">Pair your TV</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Turn the TV on and make sure this computer and the TV are on the same Wi-Fi network.
        </p>
      </header>

      <form onSubmit={handleConnect} className="flex flex-col gap-3">
        <label htmlFor="tv-host" className="text-sm font-medium text-zinc-300">
          1. TV IP address
        </label>
        <input
          id="tv-host"
          className={inputClass}
          inputMode="decimal"
          autoComplete="off"
          placeholder="192.168.1.50"
          value={host}
          onChange={(event) => setHost(event.target.value)}
          disabled={busy}
        />
        <p className="text-xs text-zinc-500">
          Find it on the TV under Settings &gt; Network &amp; Internet &gt; (your Wi-Fi) &gt; IP address.
        </p>
        <button className={buttonClass} disabled={busy || host.trim() === ""}>
          {busy && !awaitingCode ? "Connecting…" : awaitingCode ? "2. Send a new code" : "2. Connect"}
        </button>
      </form>

      <form onSubmit={handlePair} className="flex flex-col gap-3">
        <label htmlFor="tv-code" className="text-sm font-medium text-zinc-300">
          3. Code shown on the TV
        </label>
        <input
          id="tv-code"
          className={`${inputClass} text-center font-mono text-2xl tracking-[0.4em] uppercase`}
          inputMode="text"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="••••••"
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/[^0-9a-fA-F]/g, "").toUpperCase())}
          disabled={busy || !awaitingCode}
        />
        <button className={buttonClass} disabled={busy || !awaitingCode || code.length !== 6}>
          Pair
        </button>
      </form>

      {message ? (
        <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${messageColor[message.tone]}`}>
          {message.text}
        </p>
      ) : null}
    </main>
  );
}
