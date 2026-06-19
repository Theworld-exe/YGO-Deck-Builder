export interface ComboStep {
  id: string;
  action: string;
  type: 'summon' | 'search' | 'special' | 'end';
}

export interface ComboPath {
  starter: string;
  steps: ComboStep[];
}

export class ComboEngine {
  private static STARTER_REGEX = [
    /(Normal|Special) Summon.*(Add|Search|Special Summon|Special Summon 1).*from (your )?Deck/i,
    /Add 1.*from (your )?Deck to your hand/i,
    /Special Summon 1.*from (your )?Deck/i,
    /Send 1.*from (your )?Deck to the (GY|Graveyard)/i,
    /If this card is (Normal|Special) Summoned: You can (Add|Search|Special Summon)/i
  ];

  static isStarter(desc: string): boolean {
    if (!desc) return false;
    return this.STARTER_REGEX.some(regex => regex.test(desc));
  }

  static generateCombo(cardName: string, desc: string): ComboStep[] {
    const steps: ComboStep[] = [];
    
    // Logic to "guess" a combo based on text
    if (desc.includes("Normal Summon")) {
      steps.push({ id: '1', action: `Normal Summon ${cardName}`, type: 'summon' });
    } else {
      steps.push({ id: '1', action: `Activate effect of ${cardName}`, type: 'summon' });
    }

    if (desc.includes("Add") || desc.includes("Search")) {
      steps.push({ id: '2', action: "Search follow-up card from Deck", type: 'search' });
    }

    if (desc.includes("Special Summon")) {
      steps.push({ id: '3', action: "Special Summon from Deck/GY", type: 'special' });
    }

    steps.push({ id: 'final', action: "End Board established", type: 'end' });

    return steps;
  }
}
