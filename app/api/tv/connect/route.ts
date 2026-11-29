import { readJsonBody, respond } from "@/lib/tv/http";
import { getTvManager } from "@/lib/tv/manager";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return respond(async () => {
    const { host } = await readJsonBody(request);
    await getTvManager().connect(typeof host === "string" ? host : "");
    return { phase: "awaiting_code", message: "Enter the code now showing on your TV." };
  });
}
