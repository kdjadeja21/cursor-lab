import { TvError } from "@/lib/tv/errors";
import { readJsonBody, respond } from "@/lib/tv/http";
import { isTvKey } from "@/lib/tv/keys";
import { getTvManager } from "@/lib/tv/manager";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return respond(async () => {
    const { key } = await readJsonBody(request);
    if (!isTvKey(key)) {
      throw new TvError("INVALID_KEY", "Unknown key.", 400);
    }
    await getTvManager().sendKey(key);
  });
}
