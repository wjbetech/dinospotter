import { PREHISTORIC_EXPEDITIONS } from "utils";

const key = "dinospotter:expeditions:v1";

export interface ExpeditionProgress {
  currentStop: number;
  completed: boolean;
}

export interface ExpeditionProgressState {
  progress: Record<string, ExpeditionProgress>;
  available: boolean;
}

export function readExpeditionProgress(): ExpeditionProgressState {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return { progress: {}, available: true };
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null || Array.isArray(value))
      return { progress: {}, available: false };
    const progress: Record<string, ExpeditionProgress> = {};
    for (const expedition of PREHISTORIC_EXPEDITIONS) {
      const entry = (value as Record<string, unknown>)[expedition.id];
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) continue;
      const currentStop = (entry as Record<string, unknown>).currentStop;
      const completed = (entry as Record<string, unknown>).completed;
      if (
        Number.isInteger(currentStop) &&
        (currentStop as number) >= 0 &&
        (currentStop as number) < expedition.stops.length &&
        typeof completed === "boolean"
      )
        progress[expedition.id] = { currentStop: currentStop as number, completed };
    }
    return { progress, available: true };
  } catch {
    return { progress: {}, available: false };
  }
}

export function saveExpeditionProgress(expeditionId: string, value: ExpeditionProgress): boolean {
  const expedition = PREHISTORIC_EXPEDITIONS.find((entry) => entry.id === expeditionId);
  if (
    !expedition ||
    !Number.isInteger(value.currentStop) ||
    value.currentStop < 0 ||
    value.currentStop >= expedition.stops.length
  )
    return false;
  const state = readExpeditionProgress();
  if (!state.available) return false;
  try {
    localStorage.setItem(key, JSON.stringify({ ...state.progress, [expeditionId]: value }));
    window.dispatchEvent(new Event("expedition-progress-change"));
    return true;
  } catch {
    return false;
  }
}
