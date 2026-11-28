import './theme.css';

import { Basket, FREE_SHIPPING_FROM, MAX_QTY } from './core/basket';
import { books, findBook, genreNames } from './core/catalog';
import { money } from './core/money';
import { readBasket, writeBasket } from './core/persist';
import { $, h, speak } from './view/helpers';
import type { BasketEntry, Book, GenreFilter, SortMode, ViewState } from './models';

/* --------------------------------- Éléments --------------------------------- */

const shelf = $<HTMLDivElement>('#shelf');
const genresBox = $<HTMLDivElement>('#genres');
const searchInput = $<HTMLInputElement>('#search');
const sortSelect = $<HTMLSelectElement>('#sort');
const resultCount = $<HTMLParagraphElement>('#result-count');
const noResult = $<HTMLParagraphElement>('#no-result');
const detail = $<HTMLElement>('#book-detail');

const openBtn = $<HTMLButtonElement>('#open-basket');
const closeBtn = $<HTMLButtonElement>('#close-basket');
const drawer = $<HTMLElement>('#basket');
const overlay = $<HTMLDivElement>('#overlay');
const badge = $<HTMLSpanElement>('#basket-qty');
const list = $<HTMLUListElement>('#basket-list');
const emptyMsg = $<HTMLParagraphElement>('#basket-empty');
const shippingText = $<HTMLParagraphElement>('#shipping-text');
const shippingBar = $<HTMLSpanElement>('#shipping-bar');
const subtotalEl = $<HTMLElement>('#sum-subtotal');
const shippingEl = $<HTMLElement>('#sum-shipping');
const totalEl = $<HTMLElement>('#sum-total');
const clearBtn = $<HTMLButtonElement>('#clear-basket');
const orderBtn = $<HTMLButtonElement>('#order');
const notice = $<HTMLDivElement>('#notice');

/* ----------------------------------- État ----------------------------------- */

const firstBook = books[0];
if (!firstBook) throw new Error('Le catalogue est vide.');

const basket = new Basket<Book>();

const state: ViewState = {
  filter: 'all',
  sort: 'default',
  query: '',
  selectedId: firstBook.id,
};

/** Quantité choisie dans la fiche livre avant l'ajout au panier. */
let detailQty = 1;
let noticeTimer: number | undefined;

const FILTERS: readonly GenreFilter[] = ['all', 'roman', 'sciences', 'jeunesse', 'histoire'];
const SORTS: readonly SortMode[] = ['default', 'price-asc', 'price-desc', 'title'];

/* ---------------------------- Fonctions utilitaires -------------------------- */

function filterLabel(filter: GenreFilter): string {
  return filter === 'all' ? 'Tous' : genreNames[filter];
}

/** Type guard : vérifie qu'une chaîne venant du DOM est bien un SortMode. */
function isSortMode(value: string): value is SortMode {
  return (SORTS as readonly string[]).includes(value);
}

function isGenreFilter(value: string): value is GenreFilter {
  return (FILTERS as readonly string[]).includes(value);
}

function notify(message: string): void {
  notice.textContent = message;
  notice.hidden = false;
  window.clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => {
    notice.hidden = true;
  }, 2600);
  speak(message);
}

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Applique filtre + recherche + tri sans modifier le tableau d'origine. */
function visibleBooks(): Book[] {
  const query = normalize(state.query.trim());
  const result: Book[] = books.filter((book) => {
    const genreOk = state.filter === 'all' || book.genre === state.filter;
    const queryOk =
      query === '' || normalize(`${book.title} ${book.author}`).includes(query);
    return genreOk && queryOk;
  });

  switch (state.sort) {
    case 'price-asc':
      return result.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return result.sort((a, b) => b.price - a.price);
    case 'title':
      return result.sort((a, b) => a.title.localeCompare(b.title, 'fr'));
    case 'default':
      return result;
  }
}

/** Une « couverture » dessinée en CSS à partir de la couleur du livre. */
function cover(book: Book, size: 'small' | 'large' | 'mini'): HTMLDivElement {
  const node = h(
    'div',
    { class: `cover cover-${size}`, 'aria-hidden': 'true' },
    h('span', { class: 'cover-title' }, book.title),
    h('span', { class: 'cover-author' }, book.author),
  );
  node.style.setProperty('--cover', book.cover);
  return node;
}

/* --------------------------------- Rendu ------------------------------------ */

function renderGenres(): void {
  genresBox.replaceChildren(
    ...FILTERS.map((filter) =>
      h(
        'button',
        {
          type: 'button',
          class: 'chip',
          'data-genre': filter,
          'aria-pressed': String(filter === state.filter),
        },
        filterLabel(filter),
      ),
    ),
  );
}

function bookCard(book: Book): HTMLElement {
  const inBasket = basket.qtyOf(book.id);
  return h(
    'article',
    { class: book.id === state.selectedId ? 'card is-selected' : 'card' },
    cover(book, 'small'),
    h(
      'div',
      { class: 'card-body' },
      h('span', { class: 'pill' }, genreNames[book.genre]),
      h('h3', { class: 'card-title' }, book.title),
      h('p', { class: 'card-author' }, book.author),
      h(
        'p',
        { class: 'card-price' },
        money(book.price),
        inBasket > 0 ? h('span', { class: 'in-basket' }, ` · ${inBasket} au panier`) : '',
      ),
      h(
        'div',
        { class: 'card-actions' },
        h('button', { type: 'button', class: 'btn btn-ghost', 'data-do': 'show', 'data-id': book.id }, 'Détails'),
        h(
          'button',
          {
            type: 'button',
            class: 'btn btn-main',
            'data-do': 'add',
            'data-id': book.id,
            'aria-label': `Ajouter « ${book.title} » au panier`,
          },
          'Ajouter',
        ),
      ),
    ),
  );
}

function renderShelf(): void {
  const list = visibleBooks();
  shelf.replaceChildren(...list.map(bookCard));
  noResult.hidden = list.length > 0;
  resultCount.textContent = `${list.length} livre${list.length > 1 ? 's' : ''} sur ${books.length}`;
}

function renderDetail(): void {
  const book = findBook(state.selectedId) ?? firstBook;
  detail.replaceChildren(
    cover(book, 'large'),
    h(
      'div',
      { class: 'detail-info' },
      h('span', { class: 'pill' }, genreNames[book.genre]),
      h('h3', { class: 'detail-title' }, book.title),
      h('p', { class: 'detail-author' }, `par ${book.author}`),
      h('p', { class: 'detail-summary' }, book.summary),
      h(
        'ul',
        { class: 'facts' },
        h('li', {}, h('span', {}, 'Pages'), h('strong', {}, String(book.pages))),
        h('li', {}, h('span', {}, 'Parution'), h('strong', {}, String(book.year))),
        h('li', {}, h('span', {}, 'Réf.'), h('strong', {}, book.id)),
      ),
      h('p', { class: 'detail-price' }, money(book.price)),
      h(
        'div',
        { class: 'detail-buy' },
        h(
          'div',
          { class: 'stepper', role: 'group', 'aria-label': 'Quantité' },
          h('button', { type: 'button', 'data-do': 'less', 'aria-label': 'Diminuer la quantité' }, '−'),
          h('output', { 'aria-live': 'polite' }, String(detailQty)),
          h('button', { type: 'button', 'data-do': 'more', 'aria-label': 'Augmenter la quantité' }, '+'),
        ),
        h('button', { type: 'button', class: 'btn btn-main', 'data-do': 'add-many', 'data-id': book.id }, 'Ajouter au panier'),
      ),
    ),
  );
}

function basketRow(entry: BasketEntry<Book>): HTMLLIElement {
  const { item, qty } = entry;
  return h(
    'li',
    { class: 'row' },
    cover(item, 'mini'),
    h(
      'div',
      { class: 'row-info' },
      h('p', { class: 'row-title' }, item.title),
      h('p', { class: 'row-unit' }, `${money(item.price)} l'unité`),
      h(
        'div',
        { class: 'stepper stepper-sm' },
        h('button', { type: 'button', 'data-row': 'dec', 'data-id': item.id, 'aria-label': `Retirer un exemplaire de ${item.title}` }, '−'),
        h('output', {}, String(qty)),
        h('button', { type: 'button', 'data-row': 'inc', 'data-id': item.id, 'aria-label': `Ajouter un exemplaire de ${item.title}` }, '+'),
      ),
    ),
    h(
      'div',
      { class: 'row-end' },
      h('strong', {}, money(item.price * qty)),
      h('button', { type: 'button', class: 'link', 'data-row': 'del', 'data-id': item.id }, 'Retirer'),
    ),
  );
}

function renderBasket(): void {
  const entries = basket.items;
  list.replaceChildren(...entries.map(basketRow));
  emptyMsg.hidden = entries.length > 0;

  badge.textContent = String(basket.totalQty);
  subtotalEl.textContent = money(basket.subtotal);
  shippingEl.textContent = entries.length === 0 ? '—' : basket.shipping === 0 ? 'Offerte' : money(basket.shipping);
  totalEl.textContent = money(basket.total);
  orderBtn.disabled = entries.length === 0;
  clearBtn.disabled = entries.length === 0;

  const missing = FREE_SHIPPING_FROM - basket.subtotal;
  shippingText.textContent =
    missing > 0
      ? `Plus que ${money(missing)} pour la livraison offerte.`
      : 'Bravo, la livraison est offerte !';
  shippingBar.style.width = `${Math.min(100, (basket.subtotal / FREE_SHIPPING_FROM) * 100)}%`;

  writeBasket(basket.toJSON());
}

/* -------------------------------- Événements -------------------------------- */

genresBox.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const value = target.closest<HTMLButtonElement>('[data-genre]')?.dataset['genre'];
  if (value === undefined || !isGenreFilter(value)) return;
  state.filter = value;
  renderGenres();
  renderShelf();
});

searchInput.addEventListener('input', () => {
  state.query = searchInput.value;
  renderShelf();
});

sortSelect.addEventListener('change', () => {
  const value = sortSelect.value;
  if (isSortMode(value)) {
    state.sort = value;
    renderShelf();
  }
});

/** Un seul gestionnaire délégué pour les cartes et la fiche livre. */
function onBookAction(event: MouseEvent): void {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const button = target.closest<HTMLButtonElement>('button[data-do]');
  if (!button) return;

  const action = button.dataset['do'];
  const book = findBook(button.dataset['id'] ?? state.selectedId);
  if (!book) return;

  switch (action) {
    case 'add':
      basket.put(book);
      notify(`« ${book.title} » ajouté au panier`);
      break;
    case 'add-many':
      basket.put(book, detailQty);
      notify(`${detailQty} × « ${book.title} » ajouté${detailQty > 1 ? 's' : ''} au panier`);
      detailQty = 1;
      renderDetail();
      break;
    case 'show':
      state.selectedId = book.id;
      detailQty = 1;
      renderDetail();
      renderShelf();
      detail.scrollIntoView({ behavior: 'smooth', block: 'center' });
      break;
    case 'less':
      detailQty = Math.max(1, detailQty - 1);
      renderDetail();
      break;
    case 'more':
      detailQty = Math.min(MAX_QTY, detailQty + 1);
      renderDetail();
      break;
  }
}

shelf.addEventListener('click', onBookAction);
detail.addEventListener('click', onBookAction);

list.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const button = target.closest<HTMLButtonElement>('button[data-row]');
  const id = button?.dataset['id'];
  if (!button || id === undefined) return;

  const action = button.dataset['row'];
  if (action === 'inc') basket.update(id, basket.qtyOf(id) + 1);
  else if (action === 'dec') basket.update(id, basket.qtyOf(id) - 1);
  else if (action === 'del') basket.drop(id);
});

function setDrawer(open: boolean): void {
  drawer.hidden = !open;
  overlay.hidden = !open;
  openBtn.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('no-scroll', open);
  (open ? closeBtn : openBtn).focus();
}

openBtn.addEventListener('click', () => setDrawer(drawer.hidden));
closeBtn.addEventListener('click', () => setDrawer(false));
overlay.addEventListener('click', () => setDrawer(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !drawer.hidden) setDrawer(false);
});

clearBtn.addEventListener('click', () => {
  basket.empty();
  notify('Panier vidé');
});

orderBtn.addEventListener('click', () => {
  const qty = basket.totalQty;
  const total = basket.total;
  basket.empty();
  setDrawer(false);
  notify(`Commande simulée : ${qty} livre${qty > 1 ? 's' : ''} pour ${money(total)}. Rien n'a été envoyé.`);
});

/* -------------------------------- Démarrage --------------------------------- */

basket.load(readBasket(), findBook);
basket.subscribe(() => {
  renderBasket();
  renderShelf();
});

renderGenres();
renderShelf();
renderDetail();
renderBasket();
