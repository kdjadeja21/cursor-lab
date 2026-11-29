declare module "androidtv-remote" {
  import type { EventEmitter } from "node:events";
  import type { TLSSocket } from "node:tls";

  export interface TvCertificate {
    key?: string;
    cert?: string;
  }

  export interface AndroidRemoteOptions {
    pairing_port?: number;
    remote_port?: number;
    service_name?: string;
    cert?: TvCertificate;
  }

  export interface VolumeInfo {
    level: number;
    maximum: number;
    muted: boolean;
  }

  export const RemoteKeyCode: Readonly<Record<string, number>>;

  export const RemoteDirection: Readonly<{
    UNKNOWN_DIRECTION: number;
    START_LONG: number;
    END_LONG: number;
    SHORT: number;
  }>;

  /**
   * Events: "secret" (TV shows pairing code), "ready", "powered", "volume",
   * "current_app", "unpaired".
   */
  export class AndroidRemote extends EventEmitter {
    constructor(host: string, options: AndroidRemoteOptions);

    /**
     * Pairs first when no cert is supplied (resolves after pairing + connect),
     * otherwise connects. Resolves falsy on failure.
     */
    start(): Promise<boolean | undefined>;
    sendCode(code: string): boolean;
    sendPower(): void;
    sendKey(key: number, direction: number): void;
    sendAppLink(appLink: string): void;
    getCertificate(): { key: string; cert: string };
    stop(): void;

    // Internals the library does not expose a public API for.
    pairingManager?: { client?: TLSSocket };
    remoteManager?: { client?: TLSSocket; start: () => Promise<boolean | undefined> };
  }
}
