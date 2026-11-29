import { NextResponse } from "next/server";
import { TvError } from "./errors";

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    if (typeof body === "object" && body !== null && !Array.isArray(body)) {
      return body as Record<string, unknown>;
    }
  } catch {
    // fall through
  }
  throw new TvError("BAD_REQUEST", "Request body must be a JSON object.", 400);
}

export async function respond(fn: () => Promise<Record<string, unknown> | void>): Promise<NextResponse> {
  try {
    const data = await fn();
    return NextResponse.json({ ok: true, ...(data ?? {}) });
  } catch (error) {
    if (error instanceof TvError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message },
        { status: error.status },
      );
    }
    console.error("[tv] unexpected error", error);
    return NextResponse.json(
      { ok: false, code: "INTERNAL", error: "Unexpected server error." },
      { status: 500 },
    );
  }
}
