import type { BasketEntry, Sellable, StoredEntry } from '../models';

export const MAX_QTY = 20;
export const FREE_SHIPPING_FROM = 300;
export const SHIPPING_FEE = 30;

type Subscriber<T extends Sellable> = (entries: readonly BasketEntry<T>[]) => void;

/** Ramène une quantité dans l'intervalle autorisé [0, MAX_QTY]. */
function clampQty(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(Math.floor(value), MAX_QTY));
}

/**
 * Panier générique : fonctionne pour tout `T` qui possède un `id` et un `price`.
 * Il ne connaît ni le DOM ni les livres.
 */
export class Basket<T extends Sellable> {
  private entries: BasketEntry<T>[] = [];
  private readonly subscribers: Subscriber<T>[] = [];

  /** Ajoute `qty` exemplaires (ou augmente la quantité si déjà présent). */
  put(item: T, qty = 1): void {
    const entry = this.find(item.id);
    const next = clampQty((entry?.qty ?? 0) + qty);
    if (next === 0) return;
    if (entry) entry.qty = next;
    else this.entries.push({ item, qty: next });
    this.emit();
  }

  /** Fixe une quantité ; 0 ou moins retire la ligne. */
  update(id: string, qty: number): void {
    const entry = this.find(id);
    if (!entry) return;
    const next = clampQty(qty);
    if (next === 0) {
      this.drop(id);
      return;
    }
    entry.qty = next;
    this.emit();
  }

  drop(id: string): void {
    const before = this.entries.length;
    this.entries = this.entries.filter((entry) => entry.item.id !== id);
    if (this.entries.length !== before) this.emit();
  }

  empty(): void {
    if (this.entries.length === 0) return;
    this.entries = [];
    this.emit();
  }

  qtyOf(id: string): number {
    return this.find(id)?.qty ?? 0;
  }

  get items(): readonly BasketEntry<T>[] {
    return [...this.entries];
  }

  get totalQty(): number {
    return this.entries.reduce((sum, entry) => sum + entry.qty, 0);
  }

  get subtotal(): number {
    return this.entries.reduce((sum, entry) => sum + entry.item.price * entry.qty, 0);
  }

  get shipping(): number {
    if (this.entries.length === 0) return 0;
    return this.subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  }

  get total(): number {
    return this.subtotal + this.shipping;
  }

  /** Abonnement aux changements ; renvoie une fonction de désabonnement. */
  subscribe(fn: Subscriber<T>): () => void {
    this.subscribers.push(fn);
    return () => {
      const index = this.subscribers.indexOf(fn);
      if (index >= 0) this.subscribers.splice(index, 1);
    };
  }

  /** Reconstruit le panier à partir des données sauvegardées. */
  load(saved: readonly StoredEntry[], resolve: (id: string) => T | undefined): void {
    this.entries = [];
    for (const { id, qty } of saved) {
      const item = resolve(id);
      const safeQty = clampQty(qty);
      if (item && safeQty > 0 && !this.find(id)) this.entries.push({ item, qty: safeQty });
    }
    this.emit();
  }

  toJSON(): StoredEntry[] {
    return this.entries.map(({ item, qty }) => ({ id: item.id, qty }));
  }

  private find(id: string): BasketEntry<T> | undefined {
    return this.entries.find((entry) => entry.item.id === id);
  }

  private emit(): void {
    const snapshot = this.items;
    this.subscribers.forEach((fn) => fn(snapshot));
  }
}
