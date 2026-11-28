/** Récupère un élément obligatoire ; lève une erreur claire s'il manque. */
export function $<T extends HTMLElement>(selector: string): T {
  const node = document.querySelector<T>(selector);
  if (node === null) throw new Error(`Élément manquant : ${selector}`);
  return node;
}

type Attrs = Readonly<Record<string, string>>;

/**
 * Fabrique d'éléments typée : h('button', { class: 'btn' }, 'OK')
 * renvoie un HTMLButtonElement.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

/** Message pour les lecteurs d'écran, sans déplacer le focus. */
export function speak(message: string): void {
  const live = $<HTMLDivElement>('#live');
  live.textContent = '';
  requestAnimationFrame(() => {
    live.textContent = message;
  });
}
