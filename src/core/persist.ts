import type { StoredEntry } from '../models';

const KEY = 'librairie-ts:panier';

/**
 * Ce qui vient de localStorage est `unknown` : on le vérifie avec un
 * type guard avant de s'en servir.
 */
function isStoredEntry(value: unknown): value is StoredEntry {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'qty' in value &&
    typeof value.id === 'string' &&
    typeof value.qty === 'number'
  );
}

export function readBasket(): StoredEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    const data: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(data) ? data.filter(isStoredEntry) : [];
  } catch {
    return [];
  }
}

export function writeBasket(entries: readonly StoredEntry[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    // localStorage peut être indisponible (navigation privée) : le panier reste en mémoire.
  }
}
