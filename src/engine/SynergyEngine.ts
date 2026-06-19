import type { CardData } from '../services/localdb';

export class SynergyEngine {
  // Suggests cards that share the same archetype
  static getSynergySuggestions(deck: CardData[], allCards: CardData[]): CardData[] {
    const deckArchetypes = new Set<string>();
    deck.forEach(card => {
      if (card.archetype) {
        deckArchetypes.add(card.archetype);
      }
    });

    const suggestions: CardData[] = [];
    const deckIds = new Set(deck.map(c => c.id));

    allCards.forEach(card => {
      if (!deckIds.has(card.id) && card.archetype && deckArchetypes.has(card.archetype)) {
        suggestions.push(card);
      }
    });

    // Sort by some generic metric or just return top 20
    return suggestions.slice(0, 20);
  }
}
