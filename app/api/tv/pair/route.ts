import { readJsonBody, respond } from "@/lib/tv/http";
import { getTvManager } from "@/lib/tv/manager";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return respond(async () => {
    const { code } = await readJsonBody(request);
    await getTvManager().pair(typeof code === "string" ? code : "");
    return { message: "Paired." };
  });
}
