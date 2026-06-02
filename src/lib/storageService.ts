import type { Assignment } from '../types/assignment';

const STORAGE_KEY = 'assignment_watch_state';
const LAST_CHECK_KEY = 'assignment_last_check';

interface WatchState {
  knownAssignmentIds: string[];
  lastCheckTime: string;
}

export function loadWatchState(): WatchState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as WatchState;
  } catch {
    return null;
  }
}

export function saveWatchState(assignments: Assignment[]): void {
  const state: WatchState = {
    knownAssignmentIds: assignments.map(a => a.id),
    lastCheckTime: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function getLastCheckTime(): Date | null {
  try {
    const raw = localStorage.getItem(LAST_CHECK_KEY);
    if (!raw) return null;
    return new Date(raw);
  } catch {
    return null;
  }
}

export function setLastCheckTime(): void {
  localStorage.setItem(LAST_CHECK_KEY, new Date().toISOString());
}

export function findNewAssignments(
  current: Assignment[],
  knownIds: string[]
): Assignment[] {
  return current.filter(a => !knownIds.includes(a.id));
}
