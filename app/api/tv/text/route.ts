import { TvError } from "@/lib/tv/errors";
import { readJsonBody, respond } from "@/lib/tv/http";
import { MAX_TEXT_LENGTH, unsupportedChars } from "@/lib/tv/keys";
import { getTvManager } from "@/lib/tv/manager";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return respond(async () => {
    const { text, submit } = await readJsonBody(request);
    if (typeof text !== "string" || text.length === 0) {
      throw new TvError("INVALID_TEXT", "Text must be a non-empty string.", 400);
    }
    if (text.length > MAX_TEXT_LENGTH) {
      throw new TvError("INVALID_TEXT", `Text is limited to ${MAX_TEXT_LENGTH} characters.`, 400);
    }
    const bad = unsupportedChars(text);
    if (bad.length > 0) {
      throw new TvError("INVALID_TEXT", `Cannot type: ${bad.map((c) => `"${c}"`).join(" ")}`, 400);
    }
    await getTvManager().sendText(text, submit === true);
  });
}
