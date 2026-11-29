"use client";

import { useState, type FormEvent } from "react";
import { ApiError, tvApi } from "@/lib/client/api";
import { buzz } from "@/lib/client/haptics";
import { MAX_TEXT_LENGTH, unsupportedChars, type TvKey } from "@/lib/tv/keys";
import { PressButton } from "./PressButton";

interface TextEntryProps {
  onKey: (key: TvKey) => void;
  onError: (message: string) => void;
}

const actionBtn =
  "flex h-12 flex-1 items-center justify-center rounded-xl bg-zinc-800 px-3 text-sm font-semibold text-zinc-100 ring-1 ring-zinc-700 disabled:opacity-40";

export function TextEntry({ onKey, onError }: TextEntryProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const bad = unsupportedChars(text);
  const canSend = text.length > 0 && bad.length === 0 && !sending;

  async function send(submit: boolean) {
    if (!canSend) return;
    setSending(true);
    buzz();
    try {
      await tvApi.text(text, submit);
      setText("");
    } catch (error) {
      onError(error instanceof ApiError ? error.message : "Could not send text.");
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void send(false);
  }

  return (
    <section aria-label="Type text" className="rounded-2xl bg-zinc-900 p-3 ring-1 ring-zinc-800">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between text-sm font-semibold text-zinc-200"
      >
        <span>Type on TV</span>
        <span className="text-zinc-500">{open ? "Hide" : "Show"}</span>
      </button>

      {open ? (
        <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3">
          <p className="text-xs text-zinc-500">
            Focus a search box on the TV, type here (use your phone keyboard or its dictation), check it, then send.
            Letters are sent in lowercase.
          </p>
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={MAX_TEXT_LENGTH}
            autoCapitalize="none"
            autoCorrect="off"
            enterKeyHint="send"
            placeholder="Type what you want to search"
            aria-label="Text to type on the TV"
            className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-base text-zinc-100 outline-none focus:border-sky-500"
          />
          {bad.length > 0 ? (
            <p role="alert" className="text-xs text-red-400">
              Cannot type: {bad.map((char) => `"${char}"`).join(" ")}
            </p>
          ) : null}
          <div className="flex gap-2">
            <button type="submit" disabled={!canSend} className={`${actionBtn} bg-sky-600 ring-sky-500/50`}>
              {sending ? "Sending…" : "Send"}
            </button>
            <button type="button" disabled={!canSend} onClick={() => void send(true)} className={actionBtn}>
              Send + Enter
            </button>
          </div>
          <div className="flex gap-2">
            <PressButton label="Backspace" repeat onPress={() => onKey("BACKSPACE")} className={actionBtn}>
              Backspace
            </PressButton>
            <PressButton label="Enter" onPress={() => onKey("ENTER")} className={actionBtn}>
              Enter
            </PressButton>
          </div>
        </form>
      ) : null}
    </section>
  );
}
