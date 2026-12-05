/** Regras puras de turnos e rodadas (sem SDK, testáveis isoladamente). */

export interface Entry {
  id: string;
  value: number;
  addedAt: number;
}

export interface Combat {
  round: number;
  activeId: string | null;
  /** Posição de quem está agindo; usada se ele for removido durante o turno. */
  activeKey: Entry | null;
}

export const INITIAL_COMBAT: Combat = { round: 1, activeId: null, activeKey: null };

/** Maior iniciativa primeiro; empate: quem entrou antes age antes. */
export function compareEntries(a: Entry, b: Entry) {
  return b.value - a.value || a.addedAt - b.addedAt || a.id.localeCompare(b.id);
}

function activate(round: number, entry: Entry): Combat {
  const { id, value, addedAt } = entry;
  return { round, activeId: id, activeKey: { id, value, addedAt } };
}

export function nextTurn(entries: Entry[], combat: Combat): Combat {
  const sorted = [...entries].sort(compareEntries);
  if (sorted.length === 0) return combat;

  const current = sorted.findIndex((entry) => entry.id === combat.activeId);
  let next: number;
  if (current >= 0) next = current + 1;
  else if (combat.activeKey) {
    const key = combat.activeKey;
    const after = sorted.findIndex((entry) => compareEntries(entry, key) > 0);
    next = after >= 0 ? after : sorted.length;
  } else next = 0;

  return next < sorted.length
    ? activate(combat.round, sorted[next])
    : activate(combat.round + 1, sorted[0]);
}

export function previousTurn(entries: Entry[], combat: Combat): Combat {
  const sorted = [...entries].sort(compareEntries);
  if (sorted.length === 0 || !combat.activeKey) return combat;

  const current = sorted.findIndex((entry) => entry.id === combat.activeId);
  let previous: number;
  if (current >= 0) previous = current - 1;
  else {
    const key = combat.activeKey;
    previous = sorted.filter((entry) => compareEntries(entry, key) < 0).length - 1;
  }

  if (previous >= 0) return activate(combat.round, sorted[previous]);
  if (combat.round <= 1) return combat;
  return activate(combat.round - 1, sorted[sorted.length - 1]);
}

export function parseInitiative(text: string): number | null {
  const normalized = text.trim().replace(",", ".");
  if (normalized === "") return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}
