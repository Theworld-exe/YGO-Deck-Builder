import type { CardData } from '../services/localdb';

export interface BanlistValidationResult {
  isValid: boolean;
  errors: string[];
}

export class BanlistValidator {
  static validate(deck: CardData[]): BanlistValidationResult {
    const errors: string[] = [];
    let lim1Count = 0;
    let lim2Count = 0;
    let lim3Count = 0;

    const cardCounts = new Map<number, number>();
    
    deck.forEach(card => {
      cardCounts.set(card.id, (cardCounts.get(card.id) || 0) + 1);
    });

    cardCounts.forEach((count, id) => {
      const card = deck.find(c => c.id === id);
      if (!card) return;

      const banStatus = card.banlist_info?.ban_duel_links;

      if (banStatus === 'Banned') {
        errors.push(`'${card.name}' is Banned in Duel Links.`);
      }

      if (banStatus === 'Limited 1') lim1Count += count;
      if (banStatus === 'Limited 2') lim2Count += count;
      if (banStatus === 'Limited 3') lim3Count += count;

      if (!banStatus && count > 3) {
        errors.push(`'${card.name}' exceeds the 3-card limit.`);
      }
    });

    if (lim1Count > 1) {
      errors.push(`Deck contains ${lim1Count} Limited 1 cards (Max 1).`);
    }
    if (lim2Count > 2) {
      errors.push(`Deck contains ${lim2Count} Limited 2 cards (Max 2).`);
    }
    if (lim3Count > 3) {
      errors.push(`Deck contains ${lim3Count} Limited 3 cards (Max 3).`);
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}
