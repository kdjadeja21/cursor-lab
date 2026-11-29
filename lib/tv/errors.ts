export type TvErrorCode =
  | "BAD_REQUEST"
  | "INVALID_HOST"
  | "INVALID_CODE"
  | "INVALID_KEY"
  | "INVALID_APP"
  | "INVALID_TEXT"
  | "BAD_CODE"
  | "NOT_PAIRED"
  | "NOT_AWAITING_CODE"
  | "TV_UNREACHABLE"
  | "TIMEOUT"
  | "UNPAIRED"
  | "INTERNAL";

export class TvError extends Error {
  constructor(
    public readonly code: TvErrorCode,
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "TvError";
  }
}
