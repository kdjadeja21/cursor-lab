import { chmod, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

export interface SavedTv {
  host: string;
  cert: { key: string; cert: string };
}

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "tv.json");

function isSavedTv(value: unknown): value is SavedTv {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Partial<SavedTv>;
  return (
    typeof v.host === "string" &&
    typeof v.cert?.key === "string" &&
    typeof v.cert?.cert === "string"
  );
}

export async function readSavedTv(): Promise<SavedTv | null> {
  try {
    const parsed: unknown = JSON.parse(await readFile(FILE, "utf8"));
    return isSavedTv(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function writeSavedTv(tv: SavedTv): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(FILE, JSON.stringify(tv, null, 2), { mode: 0o600 });
  await chmod(FILE, 0o600);
}

export async function deleteSavedTv(): Promise<void> {
  await rm(FILE, { force: true });
}
