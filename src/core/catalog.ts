import type { Book, Genre } from '../models';

/**
 * `as const satisfies` garde les valeurs littérales tout en vérifiant
 * que chaque objet respecte bien l'interface Book.
 */
export const books = [
  {
    id: 'le-petit-prince',
    title: 'Le Petit Prince',
    author: 'Antoine de Saint-Exupéry',
    summary: "Un aviateur perdu dans le désert rencontre un enfant venu d'une autre planète.",
    genre: 'jeunesse',
    pages: 96,
    year: 1943,
    price: 65,
    cover: '#2f5d8a',
  },
  {
    id: 'l-etranger',
    title: "L'Étranger",
    author: 'Albert Camus',
    summary: "Meursault, un homme indifférent à tout, voit sa vie basculer sous le soleil d'Alger.",
    genre: 'roman',
    pages: 184,
    year: 1942,
    price: 70,
    cover: '#c2703d',
  },
  {
    id: 'cosmos',
    title: 'Cosmos',
    author: 'Carl Sagan',
    summary: "Un voyage à travers l'univers, de l'origine des étoiles à la place de l'humanité.",
    genre: 'sciences',
    pages: 384,
    year: 1980,
    price: 145,
    cover: '#1f2a44',
  },
  {
    id: 'la-boite-a-merveilles',
    title: 'La Boîte à merveilles',
    author: 'Ahmed Sefrioui',
    summary: "L'enfance d'un petit garçon dans la médina de Fès, entre rêves et souvenirs.",
    genre: 'roman',
    pages: 224,
    year: 1954,
    price: 55,
    cover: '#7a3b52',
  },
  {
    id: 'sapiens',
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    summary: "Une brève histoire de l'humanité, des premiers chasseurs-cueilleurs à aujourd'hui.",
    genre: 'histoire',
    pages: 512,
    year: 2011,
    price: 189,
    cover: '#b8963e',
  },
  {
    id: 'une-breve-histoire-du-temps',
    title: 'Une brève histoire du temps',
    author: 'Stephen Hawking',
    summary: 'Big Bang, trous noirs et nature du temps expliqués simplement.',
    genre: 'sciences',
    pages: 256,
    year: 1988,
    price: 110,
    cover: '#3e6b5a',
  },
  {
    id: 'harry-potter-1',
    title: "Harry Potter à l'école des sorciers",
    author: 'J. K. Rowling',
    summary: "Le jour de ses onze ans, Harry apprend qu'il est un sorcier.",
    genre: 'jeunesse',
    pages: 320,
    year: 1997,
    price: 95,
    cover: '#8c2f39',
  },
  {
    id: 'ibn-khaldoun',
    title: 'Ibn Khaldoun, une vie',
    author: 'Abdesselam Cheddadi',
    summary: "La vie et la pensée de l'auteur de la Muqaddima, entre Maghreb et Orient.",
    genre: 'histoire',
    pages: 288,
    year: 2006,
    price: 120,
    cover: '#4b4f7a',
  },
] as const satisfies readonly Book[];

export const genreNames: Record<Genre, string> = {
  roman: 'Roman',
  sciences: 'Sciences',
  jeunesse: 'Jeunesse',
  histoire: 'Histoire',
};

/** Recherche typée : renvoie `undefined` si l'id n'existe pas. */
export function findBook(id: string): Book | undefined {
  return books.find((book) => book.id === id);
}
