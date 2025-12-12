import { getJson, setJson } from "../../utils/storage";

export type CompassEntry = {
  id: string;
  createdAt: number;
  alignmentScore: number; // 0..100
  alignedCount: number;
  distractedCount: number;
  tags: string[];
  why: string;
  goalId?: string | null;
};

const KEY = "compass_entries_v1";

export async function loadCompassEntries(): Promise<CompassEntry[]> {
  const data = await getJson<CompassEntry[]>(KEY);
  return data ?? [];
}

export async function addCompassEntry(entry: CompassEntry): Promise<void> {
  const existing = await loadCompassEntries();
  await setJson(KEY, [entry, ...existing]);
}
