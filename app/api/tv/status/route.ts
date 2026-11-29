import { respond } from "@/lib/tv/http";
import { getTvManager } from "@/lib/tv/manager";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return respond(async () => ({ ...(await getTvManager().getStatus()) }));
}
