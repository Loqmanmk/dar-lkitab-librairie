/**
 * Types du domaine : livres, genres, tri et lignes du panier.
 *
 * Les unions littérales limitent les valeurs possibles : une faute de frappe
 * dans un genre ou un mode de tri devient une erreur de compilation.
 */

export type Genre = 'roman' | 'sciences' | 'jeunesse' | 'histoire';

export type GenreFilter = Genre | 'all';

export type SortMode = 'default' | 'price-asc' | 'price-desc' | 'title';

/** Contrat minimal pour qu'un article puisse être mis dans un panier. */
export interface Sellable {
  readonly id: string;
  readonly price: number;
}

/** Un livre du catalogue. `readonly` empêche toute modification après création. */
export interface Book extends Sellable {
  readonly title: string;
  readonly author: string;
  readonly summary: string;
  readonly genre: Genre;
  readonly pages: number;
  readonly year: number;
  readonly cover: `#${string}`;
}

/** Une ligne du panier : un article et sa quantité. */
export interface BasketEntry<T extends Sellable> {
  readonly item: T;
  qty: number;
}

/** Forme enregistrée dans localStorage (on ne garde que l'id et la quantité). */
export interface StoredEntry {
  readonly id: string;
  readonly qty: number;
}

/** État de l'interface, regroupé dans un seul objet. */
export interface ViewState {
  filter: GenreFilter;
  sort: SortMode;
  query: string;
  selectedId: string;
}
