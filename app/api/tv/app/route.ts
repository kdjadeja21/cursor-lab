import { TvError } from "@/lib/tv/errors";
import { readJsonBody, respond } from "@/lib/tv/http";
import { isTvApp } from "@/lib/tv/keys";
import { getTvManager } from "@/lib/tv/manager";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return respond(async () => {
    const { app } = await readJsonBody(request);
    if (!isTvApp(app)) {
      throw new TvError("INVALID_APP", "Unknown app.", 400);
    }
    await getTvManager().launchApp(app);
  });
}
