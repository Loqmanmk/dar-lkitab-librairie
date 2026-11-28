# Dar Lkitab — Librairie en TypeScript

Projet d'apprentissage TypeScript : une librairie en ligne avec catalogue de livres, fiche livre et panier fonctionnel. La colonne de gauche est volontairement vide (section réservée de la mise en page) ; le catalogue et la fiche livre sont à droite.

## Captures d'écran

**Ordinateur — page complète**

![Librairie sur ordinateur](docs/screenshots/desktop.png)

**Panier ouvert**

![Panier avec deux livres](docs/screenshots/cart.png)

**Mobile — 390 px**

![Librairie sur mobile](docs/screenshots/mobile.png)

## Lancer le projet

```bash
npm install
npm run dev      # ouvrir l'URL affichée par Vite
npm run build    # vérification stricte des types + build de production
```

## Fonctionnalités

- En-tête avec navigation et bouton **Panier** (nombre d'articles) ; pied de page.
- 8 livres, filtres par genre, **recherche** par titre ou auteur (sans tenir compte des accents) et **tri** (prix, titre).
- Fiche livre détaillée (pages, année, référence) avec **choix de la quantité** avant l'ajout.
- Panier : ajout, + / −, retrait, vider, sous-total, **frais de livraison** (offerte dès 300 MAD avec barre de progression), total.
- Prix en dirhams (`Intl.NumberFormat`, `MAD`).
- Sauvegarde du panier dans `localStorage`.
- Commande simulée : rien n'est envoyé.
- Accessible : navigation au clavier, `Échap` ferme le panier, annonces pour lecteurs d'écran, responsive.

## Notions TypeScript utilisées

| Notion | Fichier |
| --- | --- |
| Interfaces, unions littérales, `readonly`, template literal type (`` `#${string}` ``) | `src/models.ts` |
| `as const satisfies`, `Record<Genre, string>` | `src/core/catalog.ts` |
| Classe générique `Basket<T extends Sellable>`, getters, abonnements | `src/core/basket.ts` |
| `unknown` + type guard (`value is StoredEntry`) avec `in` | `src/core/persist.ts` |
| Fabrique DOM générique `h<K extends keyof HTMLElementTagNameMap>` | `src/view/helpers.ts` |
| Type guards sur les valeurs du DOM, `switch` exhaustif, délégation d'événements | `src/app.ts` |

`tsconfig.json` active `strict`, `noUncheckedIndexedAccess` et `exactOptionalPropertyTypes`.

## Structure

```
src/
  models.ts        types du domaine
  app.ts           état, rendu et événements
  theme.css        styles
  core/
    catalog.ts     données des livres
    basket.ts      panier générique
    persist.ts     lecture / écriture localStorage
    money.ts       format des prix (MAD)
  view/
    helpers.ts     utilitaires DOM typés
```
