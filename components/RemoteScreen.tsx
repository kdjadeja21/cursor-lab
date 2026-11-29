"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ApiError, tvApi, type TvStatusResponse } from "@/lib/client/api";
import { buzz } from "@/lib/client/haptics";
import type { TvApp, TvKey } from "@/lib/tv/keys";
import { Dpad } from "./Dpad";
import { TextEntry } from "./TextEntry";
import { PressButton } from "./PressButton";
import {
  BackIcon,
  ForwardIcon,
  GearIcon,
  HomeIcon,
  MenuIcon,
  MinusIcon,
  MuteIcon,
  PlayPauseIcon,
  PlusIcon,
  PowerIcon,
  RewindIcon,
  ChevronDown,
  ChevronUp,
} from "./icons";

interface RemoteScreenProps {
  status: TvStatusResponse;
  onStatusChange: () => void;
}

const MAX_IN_FLIGHT_PER_KEY = 2;

const KEYBOARD_MAP: Record<string, TvKey> = {
  ArrowUp: "UP",
  ArrowDown: "DOWN",
  ArrowLeft: "LEFT",
  ArrowRight: "RIGHT",
  Enter: "OK",
  Escape: "BACK",
  Backspace: "BACK",
};

const roundBtn = "flex h-16 w-16 items-center justify-center rounded-full bg-zinc-800 text-zinc-100 ring-1 ring-zinc-700";
const pillBtn = "flex h-16 flex-1 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-100 ring-1 ring-zinc-700";

function Group({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <section aria-label={title} className="flex items-center justify-between gap-3">
      {children}
    </section>
  );
}

export function RemoteScreen({ status, onStatusChange }: RemoteScreenProps) {
  const [toast, setToast] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlight = useRef<Map<string, number>>(new Map());

  const showError = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const run = useCallback(
    async (id: string, action: () => Promise<unknown>) => {
      const count = inFlight.current.get(id) ?? 0;
      if (count >= MAX_IN_FLIGHT_PER_KEY) return;
      inFlight.current.set(id, count + 1);
      try {
        await action();
      } catch (error) {
        buzz([40, 40, 40]);
        showError(error instanceof ApiError ? error.message : "Command failed.");
        onStatusChange();
      } finally {
        inFlight.current.set(id, (inFlight.current.get(id) ?? 1) - 1);
      }
    },
    [onStatusChange, showError],
  );

  const sendKey = useCallback((key: TvKey) => void run(key, () => tvApi.key(key)), [run]);
  const launch = useCallback((app: TvApp) => void run(`app:${app}`, () => tvApi.app(app)), [run]);
  const power = useCallback(() => void run("power", () => tvApi.power()), [run]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(target.tagName))
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = Object.hasOwn(KEYBOARD_MAP, event.key) ? KEYBOARD_MAP[event.key] : undefined;
      if (!key) return;
      event.preventDefault();
      sendKey(key);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sendKey]);

  async function forgetTv() {
    if (!window.confirm("Forget this TV? You will need to pair again.")) return;
    try {
      await tvApi.disconnect(true);
    } catch (error) {
      showError(error instanceof ApiError ? error.message : "Could not forget the TV.");
    }
    setSettingsOpen(false);
    onStatusChange();
  }

  const indicator = status.connected
    ? { color: "bg-emerald-400", text: "Connected" }
    : { color: "bg-amber-400", text: "Not connected (will retry on next press)" };

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col gap-5 px-5 pt-5 pb-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-zinc-400" role="status" title={indicator.text}>
          <span className={`h-2.5 w-2.5 rounded-full ${indicator.color}`} />
          <span>{status.connected ? `TV ${status.host ?? ""}` : "Offline"}</span>
        </div>
        <button
          type="button"
          aria-label="Settings"
          onClick={() => setSettingsOpen(true)}
          className="rounded-full p-2 text-zinc-400 hover:bg-zinc-800"
        >
          <GearIcon />
        </button>
      </header>

      <Group title="Power and apps">
        <PressButton label="Power" onPress={power} className={`${roundBtn} shrink-0 bg-red-600/90 ring-red-500/50`}>
          <PowerIcon />
        </PressButton>
        <PressButton label="Live TV" onPress={() => sendKey("LIVE_TV")} className={`${pillBtn} min-w-0 text-sm font-semibold text-sky-300`}>
          Live TV
        </PressButton>
        <PressButton label="Launch YouTube" onPress={() => launch("youtube")} className={`${pillBtn} min-w-0 text-sm font-semibold text-red-400`}>
          YouTube
        </PressButton>
        <PressButton label="Launch Netflix" onPress={() => launch("netflix")} className={`${pillBtn} min-w-0 text-sm font-semibold text-red-500`}>
          Netflix
        </PressButton>
      </Group>

      <Dpad onKey={sendKey} />

      <Group title="Navigation">
        <PressButton label="Back" onPress={() => sendKey("BACK")} className={pillBtn}>
          <BackIcon />
        </PressButton>
        <PressButton label="Home" onPress={() => sendKey("HOME")} className={pillBtn}>
          <HomeIcon />
        </PressButton>
        <PressButton label="Menu" onPress={() => sendKey("MENU")} className={pillBtn}>
          <MenuIcon />
        </PressButton>
      </Group>

      <Group title="Volume and channel">
        <div className="flex flex-col items-center gap-2 rounded-3xl bg-zinc-900 p-2 ring-1 ring-zinc-800">
          <PressButton label="Volume up" repeat onPress={() => sendKey("VOLUME_UP")} className={roundBtn}>
            <PlusIcon />
          </PressButton>
          <span className="text-[10px] tracking-widest text-zinc-500 uppercase">Vol</span>
          <PressButton label="Volume down" repeat onPress={() => sendKey("VOLUME_DOWN")} className={roundBtn}>
            <MinusIcon />
          </PressButton>
        </div>
        <PressButton label="Mute" onPress={() => sendKey("MUTE")} className={roundBtn}>
          <MuteIcon />
        </PressButton>
        <div className="flex flex-col items-center gap-2 rounded-3xl bg-zinc-900 p-2 ring-1 ring-zinc-800">
          <PressButton label="Channel up" onPress={() => sendKey("CHANNEL_UP")} className={roundBtn}>
            <ChevronUp />
          </PressButton>
          <span className="text-[10px] tracking-widest text-zinc-500 uppercase">Ch</span>
          <PressButton label="Channel down" onPress={() => sendKey("CHANNEL_DOWN")} className={roundBtn}>
            <ChevronDown />
          </PressButton>
        </div>
      </Group>

      <Group title="Playback">
        <PressButton label="Rewind" onPress={() => sendKey("REWIND")} className={pillBtn}>
          <RewindIcon />
        </PressButton>
        <PressButton label="Play or pause" onPress={() => sendKey("PLAY_PAUSE")} className={pillBtn}>
          <PlayPauseIcon />
        </PressButton>
        <PressButton label="Fast forward" onPress={() => sendKey("FAST_FORWARD")} className={pillBtn}>
          <ForwardIcon />
        </PressButton>
      </Group>

      <TextEntry onKey={sendKey} onError={showError} />

      {toast ? (
        <div
          role="alert"
          className="fixed inset-x-4 bottom-6 z-20 mx-auto max-w-sm rounded-xl bg-red-600 px-4 py-3 text-sm font-medium text-white shadow-xl"
        >
          {toast}
        </div>
      ) : null}

      {settingsOpen ? (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/60" onClick={() => setSettingsOpen(false)}>
          <div
            className="w-full max-w-sm rounded-t-3xl bg-zinc-900 p-6 ring-1 ring-zinc-700"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="text-lg font-semibold">Settings</h2>
            <dl className="mt-3 space-y-1 text-sm text-zinc-400">
              <div className="flex justify-between">
                <dt>TV address</dt>
                <dd className="text-zinc-200">{status.host ?? "-"}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Status</dt>
                <dd className="text-zinc-200">{indicator.text}</dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={forgetTv}
                className="rounded-xl bg-red-600 px-4 py-3 font-semibold text-white active:scale-[0.98]"
              >
                Re-pair / Forget TV
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="rounded-xl bg-zinc-800 px-4 py-3 font-semibold text-zinc-200 active:scale-[0.98]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
