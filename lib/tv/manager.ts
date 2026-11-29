import { AndroidRemote, RemoteDirection, RemoteKeyCode } from "androidtv-remote";
import { TvError } from "./errors";
import { TV_APPS, TV_KEYS, charToKeycodeName, type TvApp, type TvKey } from "./keys";
import { deleteSavedTv, readSavedTv, writeSavedTv, type SavedTv } from "./storage";

const SERVICE_NAME = "TV Remote Web";
const PAIRING_PORT = 6467;
const REMOTE_PORT = 6466;
const CODE_PROMPT_TIMEOUT_MS = 15_000;
const PAIR_FINISH_TIMEOUT_MS = 20_000;
const RECONNECT_TIMEOUT_MS = 6_000;
const TEXT_KEY_DELAY_MS = 35;

type Phase = "idle" | "pairing" | "awaiting_code" | "connecting" | "ready";

interface Session {
  remote: AndroidRemote;
  host: string;
  isPairing: boolean;
  codeAccepted: boolean;
  ready: boolean;
  stale: boolean;
}

export interface TvStatus {
  paired: boolean;
  connected: boolean;
  host: string | null;
  phase: Phase;
  lastError: string | null;
}

const HOST_PATTERN =
  /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}|[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*)$/;

function unreachable(host: string): TvError {
  return new TvError(
    "TV_UNREACHABLE",
    `Could not reach the TV at ${host}. Make sure it is switched on (not in standby), on the same network, and that ports 6466/6467 are not blocked.`,
    503,
  );
}

function socketOpen(session: Session): boolean {
  const socket = session.remote.remoteManager?.client;
  return !!socket && !socket.destroyed && socket.readyState === "open";
}

function destroySession(session: Session): void {
  session.stale = true;
  session.ready = false;
  session.remote.removeAllListeners();
  // The library restarts the remote connection whenever the socket closes; neutralise that.
  const remoteManager = session.remote.remoteManager;
  if (remoteManager) {
    remoteManager.start = async () => false;
    remoteManager.client?.destroy();
  }
  // Destroying with an error makes the pairing promise reject instead of continuing to connect.
  session.remote.pairingManager?.client?.destroy(new Error("cancelled"));
}

interface Waiter {
  promise: Promise<void>;
  cancel: () => void;
}

function waitForEvent(remote: AndroidRemote, event: string, ms: number): Waiter {
  let cancel = () => {};
  const promise = new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      remote.off(event, onEvent);
      reject(new TvError("TIMEOUT", "Timed out waiting for the TV to respond.", 504));
    }, ms);
    function onEvent() {
      clearTimeout(timer);
      resolve();
    }
    cancel = () => {
      clearTimeout(timer);
      remote.off(event, onEvent);
    };
    remote.once(event, onEvent);
  });
  promise.catch(() => {});
  return { promise, cancel };
}

class TvManager {
  private saved: SavedTv | null = null;
  private loaded = false;
  private session: Session | null = null;
  private phase: Phase = "idle";
  private lastError: string | null = null;
  private opChain: Promise<unknown> = Promise.resolve();
  private textChain: Promise<unknown> | undefined;

  /** Serialise state-changing operations (connect/pair/disconnect). */
  private exclusive<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.opChain.then(fn, fn);
    this.opChain = run.catch(() => {});
    return run;
  }

  private async load(): Promise<void> {
    if (this.loaded) return;
    this.saved = await readSavedTv();
    this.loaded = true;
  }

  async getStatus(): Promise<TvStatus> {
    await this.load();
    if (this.saved && !this.session) {
      this.startSavedSession();
    }
    const session = this.session;
    return {
      paired: this.saved !== null,
      connected: !!session && session.ready && socketOpen(session),
      host: this.saved?.host ?? session?.host ?? null,
      phase: this.phase,
      lastError: this.lastError,
    };
  }

  connect(rawHost: string): Promise<void> {
    const host = rawHost.trim();
    if (!HOST_PATTERN.test(host)) {
      throw new TvError("INVALID_HOST", "Enter a valid TV IP address, e.g. 192.168.1.50.", 400);
    }
    return this.exclusive(async () => {
      await this.load();
      this.dropSession();
      this.saved = null;
      await deleteSavedTv();
      this.lastError = null;

      const session = this.createSession(host, undefined);
      this.phase = "pairing";

      const secret = waitForEvent(session.remote, "secret", CODE_PROMPT_TIMEOUT_MS);
      const started = session.remote
        .start()
        .catch(() => undefined)
        .then((ok) => {
          if (session.stale) return ok;
          if (!ok && !session.codeAccepted) {
            this.failSession(
              session,
              "Pairing was cancelled or timed out on the TV. Press Connect to try again.",
            );
          }
          return ok;
        });

      const outcome = await Promise.race([
        secret.promise.then(() => "secret" as const),
        started.then(() => "failed" as const),
      ]).catch((error: unknown) => error);
      secret.cancel();

      if (outcome === "secret") {
        this.phase = "awaiting_code";
        return;
      }
      this.dropSession();
      const error = unreachable(host);
      this.lastError = error.message;
      throw error;
    });
  }

  pair(rawCode: string): Promise<void> {
    const code = rawCode.trim();
    if (!/^[0-9a-fA-F]{6}$/.test(code)) {
      throw new TvError("INVALID_CODE", "The pairing code is 6 characters, as shown on the TV.", 400);
    }
    return this.exclusive(async () => {
      const session = this.session;
      if (!session || session.stale || this.phase !== "awaiting_code") {
        throw new TvError(
          "NOT_AWAITING_CODE",
          "No pairing in progress. Press Connect first so the TV shows a code.",
          409,
        );
      }
      const finished = waitForEvent(session.remote, "ready", PAIR_FINISH_TIMEOUT_MS);
      let accepted = false;
      try {
        accepted = session.remote.sendCode(code);
      } catch {
        accepted = false;
      }
      if (!accepted) {
        finished.cancel();
        this.dropSession();
        this.lastError = "Wrong pairing code.";
        throw new TvError(
          "BAD_CODE",
          "Wrong pairing code. Press Connect again to get a new code on the TV.",
          400,
        );
      }
      session.codeAccepted = true;
      this.phase = "connecting";
      try {
        await finished.promise;
      } catch {
        this.dropSession();
        throw new TvError(
          "TIMEOUT",
          "The code was accepted but the TV did not finish connecting. Press Connect and try again.",
          504,
        );
      }
    });
  }

  disconnect(forget: boolean): Promise<void> {
    return this.exclusive(async () => {
      await this.load();
      this.dropSession();
      this.lastError = null;
      if (forget) {
        this.saved = null;
        await deleteSavedTv();
      }
    });
  }

  async sendKey(key: TvKey): Promise<void> {
    const code = RemoteKeyCode[TV_KEYS[key]];
    if (typeof code !== "number") {
      throw new TvError("INTERNAL", `Key ${key} is not supported by the TV library.`, 500);
    }
    const session = await this.ensureReady();
    this.write(() => session.remote.sendKey(code, RemoteDirection.SHORT));
  }

  /** Types text as key presses, one at a time, never interleaving with other text. */
  sendText(text: string, submit: boolean): Promise<void> {
    const run = (this.textChain ?? Promise.resolve()).then(() => this.typeText(text, submit));
    this.textChain = run.catch(() => {});
    return run;
  }

  private async typeText(text: string, submit: boolean): Promise<void> {
    const names = [...text].map((char) => {
      const name = charToKeycodeName(char);
      if (!name) throw new TvError("INVALID_TEXT", `Cannot type the character "${char}".`, 400);
      return name;
    });
    if (submit) names.push(TV_KEYS.ENTER);
    const session = await this.ensureReady();
    for (const name of names) {
      const code = RemoteKeyCode[name];
      if (typeof code !== "number") {
        throw new TvError("INTERNAL", `Key ${name} is not supported by the TV library.`, 500);
      }
      if (session.stale || !socketOpen(session)) throw unreachable(session.host);
      this.write(() => session.remote.sendKey(code, RemoteDirection.SHORT));
      await new Promise((resolve) => setTimeout(resolve, TEXT_KEY_DELAY_MS));
    }
  }

  async sendPower(): Promise<void> {
    const session = await this.ensureReady();
    this.write(() => session.remote.sendPower());
  }

  async launchApp(app: TvApp): Promise<void> {
    const session = await this.ensureReady();
    this.write(() => session.remote.sendAppLink(TV_APPS[app]));
  }

  private write(action: () => void): void {
    try {
      action();
    } catch {
      throw new TvError("TV_UNREACHABLE", "Lost connection to the TV. Try again.", 503);
    }
  }

  private createSession(host: string, cert: SavedTv["cert"] | undefined): Session {
    const session: Session = {
      remote: new AndroidRemote(host, {
        pairing_port: PAIRING_PORT,
        remote_port: REMOTE_PORT,
        service_name: SERVICE_NAME,
        cert,
      }),
      host,
      isPairing: !cert,
      codeAccepted: false,
      ready: false,
      stale: false,
    };
    this.session = session;

    session.remote.on("ready", () => {
      if (session.stale) return;
      session.ready = true;
      this.phase = "ready";
      this.lastError = null;
      if (session.isPairing) {
        session.isPairing = false;
        this.saved = { host, cert: session.remote.getCertificate() };
        void writeSavedTv(this.saved).catch((error: unknown) => {
          this.lastError = `Paired, but could not save pairing data: ${String(error)}`;
        });
      }
    });
    session.remote.on("unpaired", () => {
      if (session.stale) return;
      this.failSession(session, "The TV no longer recognises this remote. Please pair again.");
      this.saved = null;
      void deleteSavedTv();
    });
    return session;
  }

  private startSavedSession(): Session {
    const saved = this.saved;
    if (!saved) throw new TvError("NOT_PAIRED", "No TV is paired yet.", 409);
    const session = this.createSession(saved.host, saved.cert);
    this.phase = "connecting";
    void session.remote
      .start()
      .catch(() => undefined)
      .then(() => {
        // Teardown may have happened while the library was still starting up.
        if (session.stale) destroySession(session);
      });
    return session;
  }

  private failSession(session: Session, message: string): void {
    destroySession(session);
    if (this.session === session) {
      this.session = null;
      this.phase = "idle";
      this.lastError = message;
    }
  }

  private dropSession(): void {
    if (this.session) destroySession(this.session);
    this.session = null;
    this.phase = "idle";
  }

  private async ensureReady(): Promise<Session> {
    await this.load();
    if (!this.saved) {
      throw new TvError("NOT_PAIRED", "No TV is paired yet. Pair your TV first.", 409);
    }
    let session = this.session;
    if (session && session.isPairing) {
      throw new TvError("NOT_PAIRED", "Pairing is still in progress.", 409);
    }
    if (session && session.ready && socketOpen(session)) return session;

    if (!session || session.stale) {
      session = this.startSavedSession();
    } else {
      // Socket dropped; the library is reconnecting by itself.
      session.ready = false;
    }
    try {
      await waitForEvent(session.remote, "ready", RECONNECT_TIMEOUT_MS).promise;
    } catch {
      throw unreachable(this.saved?.host ?? session.host);
    }
    if (session.stale || !socketOpen(session)) throw unreachable(session.host);
    return session;
  }
}

declare global {
  var __tvManager: TvManager | undefined;
}

export function getTvManager(): TvManager {
  const existing = globalThis.__tvManager;
  if (!existing) {
    globalThis.__tvManager = new TvManager();
    return globalThis.__tvManager;
  }
  // After a hot reload the surviving instance still has the old class's methods (and old
  // closed-over key tables). Re-point it at the current class so new code is used while the
  // live connection and pairing state are kept.
  if (Object.getPrototypeOf(existing) !== TvManager.prototype) {
    Object.setPrototypeOf(existing, TvManager.prototype);
  }
  return existing;
}
