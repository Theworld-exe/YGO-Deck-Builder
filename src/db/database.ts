import Dexie, { type EntityTable } from 'dexie';
import type { CardData } from '../services/localdb';

export interface Deck {
  id?: number;
  name: string;
  cards: CardData[];
}

const db = new Dexie('YgoDeckBuilderDB') as Dexie & {
  decks: EntityTable<Deck, 'id'>;
};

db.version(1).stores({
  decks: '++id, name'
});

export { db };
