/** Whitelist of keys the browser may request, mapped to androidtv-remote RemoteKeyCode names. */
export const TV_KEYS = {
  UP: "KEYCODE_DPAD_UP",
  DOWN: "KEYCODE_DPAD_DOWN",
  LEFT: "KEYCODE_DPAD_LEFT",
  RIGHT: "KEYCODE_DPAD_RIGHT",
  OK: "KEYCODE_DPAD_CENTER",
  BACK: "KEYCODE_BACK",
  HOME: "KEYCODE_HOME",
  MENU: "KEYCODE_MENU",
  VOLUME_UP: "KEYCODE_VOLUME_UP",
  VOLUME_DOWN: "KEYCODE_VOLUME_DOWN",
  MUTE: "KEYCODE_VOLUME_MUTE",
  CHANNEL_UP: "KEYCODE_CHANNEL_UP",
  CHANNEL_DOWN: "KEYCODE_CHANNEL_DOWN",
  PLAY_PAUSE: "KEYCODE_MEDIA_PLAY_PAUSE",
  REWIND: "KEYCODE_MEDIA_REWIND",
  FAST_FORWARD: "KEYCODE_MEDIA_FAST_FORWARD",
} as const;

export type TvKey = keyof typeof TV_KEYS;

export function isTvKey(value: unknown): value is TvKey {
  return typeof value === "string" && Object.hasOwn(TV_KEYS, value);
}

/** App links accepted by `sendAppLink`. */
export const TV_APPS = {
  youtube: "https://www.youtube.com",
  netflix: "https://www.netflix.com",
} as const;

export type TvApp = keyof typeof TV_APPS;

export function isTvApp(value: unknown): value is TvApp {
  return typeof value === "string" && Object.hasOwn(TV_APPS, value);
}
