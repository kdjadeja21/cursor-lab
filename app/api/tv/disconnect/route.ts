import { respond } from "@/lib/tv/http";
import { getTvManager } from "@/lib/tv/manager";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return respond(async () => {
    let forget = false;
    try {
      const body: unknown = await request.json();
      forget = typeof body === "object" && body !== null && (body as { forget?: unknown }).forget === true;
    } catch {
      // empty body: just disconnect
    }
    await getTvManager().disconnect(forget);
  });
}
