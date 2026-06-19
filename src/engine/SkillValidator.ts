import type { CardData } from '../services/localdb';

export interface ValidationStatus {
  isValid: boolean;
  message: string;
}

export class SkillValidator {
  /**
   * Validates a deck against a skill's text using Regex heuristics.
   */
  static validate(deck: CardData[], skillText: string): ValidationStatus {
    if (!skillText) return { isValid: true, message: "No specific skill requirements detected." };

    let isValid = true;
    const messages: string[] = [];

    // 1. Quantity Check: (\d+)\s+or\s+more\s+(?:cards|monsters|spells|traps)
    const qtyRegex = /(\d+)\s+or\s+more\s+(cards|monsters|spells|traps)/i;
    const qtyMatch = skillText.match(qtyRegex);
    if (qtyMatch) {
      const requiredAmount = parseInt(qtyMatch[1], 10);
      const type = qtyMatch[2].toLowerCase();
      
      let count = 0;
      if (type === 'cards') count = deck.length;
      else if (type === 'monsters') count = deck.filter(c => c.type.toLowerCase().includes('monster')).length;
      else if (type === 'spells') count = deck.filter(c => c.type.toLowerCase().includes('spell')).length;
      else if (type === 'traps') count = deck.filter(c => c.type.toLowerCase().includes('trap')).length;

      if (count < requiredAmount) {
        isValid = false;
        messages.push(`Requires ${requiredAmount} or more ${type} (Current: ${count})`);
      }
    }

    // 2. Archetype Check: (?:[A-Z][a-z]+\s*)+(?=cards|monsters)
    // Extracting strict archetypes from arbitrary text is tricky, we'll use a simpler heuristic for testing
    // if the skill explicitly mentions "Elemental HERO" monsters, etc.
    const archetypeRegex = /"([^"]+)"\s+(?:cards|monsters)/i;
    const archMatch = skillText.match(archetypeRegex);
    if (archMatch) {
      const archetype = archMatch[1];
      const count = deck.filter(c => c.name.includes(archetype) || c.desc.includes(archetype)).length;
      if (count === 0) {
        messages.push(`Requires "${archetype}" cards.`);
        // Note: Not strictly invalidating here because sometimes it just says "if you have 0 'Arch' cards", but it's a good alert
      }
    }

    if (isValid && messages.length === 0) {
      return { isValid: true, message: "Deck meets apparent skill requirements." };
    }

    return { isValid, message: messages.join(' | ') };
  }

  /**
   * Extracts potential card names that should be pinned based on quotes in the text.
   * e.g. 'Add 1 "Dark Magician" from your Deck'
   */
  static getPinnedCards(skillText: string): string[] {
    if (!skillText) return [];
    
    const pinned = [];
    const quoteRegex = /"([^"]+)"/g;
    let match;
    while ((match = quoteRegex.exec(skillText)) !== null) {
      // Exclude simple words or too long quotes
      const word = match[1];
      if (word.length > 3 && word.length < 40) {
        pinned.push(word.toLowerCase());
      }
    }
    return pinned;
  }
}
