import { getJson, setJson } from "../../utils/storage";
import { Goal } from "./types";

const KEY = "tattva_v1_goals";

export async function loadGoals(): Promise<Goal[]> {
  return (await getJson<Goal[]>(KEY)) ?? [];
}

export async function saveGoals(goals: Goal[]) {
  await setJson(KEY, goals);
}
