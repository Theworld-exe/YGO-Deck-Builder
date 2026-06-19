import type { CardData } from '../services/localdb';

// Combination formula: nCr = n! / (r! * (n-r)!)
function combinations(n: number, r: number): number {
  if (r > n || n < 0 || r < 0) return 0;
  if (r === 0 || r === n) return 1;
  let num = 1;
  let den = 1;
  for (let i = 1; i <= r; i++) {
    num *= (n - i + 1);
    den *= i;
  }
  return num / den;
}

// Hypergeometric distribution probability of drawing EXACTLY k successes in n draws
// from a population of N containing K successes.
function hypergeometricProb(k: number, N: number, K: number, n: number): number {
  return (combinations(K, k) * combinations(N - K, n - k)) / combinations(N, n);
}

export class ConsistencyEngine {
  static isStarter(card: CardData): boolean {
    if (!card.desc) return false;
    const descLower = card.desc.toLowerCase();
    return descLower.includes('add from deck') || descLower.includes('special summon from deck');
  }

  // Calculate the probability of drawing AT LEAST 1 starter in a 4-card opening hand
  static calculateConsistencyScore(deck: CardData[]): number {
    const deckSize = deck.length;
    // Assume 20 if the deck is smaller just to give an estimate, or 0 if empty
    if (deckSize === 0) return 0; 
    
    // Use the actual deck size or minimum 20 for the hypergeometric formula
    const populationSize = Math.max(20, deckSize);

    let startersCount = 0;
    deck.forEach(card => {
      if (this.isStarter(card)) {
        startersCount++;
      }
    });

    // Probability of drawing 0 starters
    const handSize = 4;
    const pZero = hypergeometricProb(0, populationSize, startersCount, handSize);

    // Probability of at least 1 starter
    const pAtLeastOne = 1 - pZero;
    
    // Return percentage
    return Math.round(pAtLeastOne * 100);
  }
}
