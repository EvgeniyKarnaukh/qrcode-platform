export interface DisputeEntry {
  id: string;
  delta: number;
  reason: string;
}

/**
 * Which credits a won dispute gives back: exactly those that disputes took and nothing returned yet,
 * the latest dispute first. One result per ledger entry that took credits.
 */
export function creditsToRestore(entries: DisputeEntry[]): { takenBy: string; delta: number }[] {
  let owed = -entries.reduce((sum, entry) => sum + entry.delta, 0);
  const out: { takenBy: string; delta: number }[] = [];
  for (const entry of [...entries].reverse()) {
    if (owed <= 0) break;
    if (entry.delta >= 0) continue;
    const delta = Math.min(-entry.delta, owed);
    out.push({ takenBy: entry.id, delta });
    owed -= delta;
  }
  return out;
}
