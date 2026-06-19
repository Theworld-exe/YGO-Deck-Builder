export interface CardData {
  id: number;
  name: string;
  type: string;
  desc: string;
  card_images: {
    image_url_small: string;
  }[];
  character?: string | null;
  banlist_info?: { ban_duel_links?: string } | null;
  archetype?: string;
}

export const fetchAllCards = async (): Promise<CardData[]> => {
  try {
    // @ts-expect-error injected via preload
    return await window.electronAPI.getAllCards();
  } catch (error) {
    console.error('Error fetching cards:', error);
    return [];
  }
};

export const fetchCharacters = async (): Promise<string[]> => {
  try {
    // @ts-expect-error injected via preload
    return await window.electronAPI.getCharacters();
  } catch (error) {
    console.error('Error fetching characters:', error);
    return [];
  }
};

export const fetchSkillsForCharacter = async (character: string): Promise<CardData[]> => {
  try {
    // @ts-expect-error injected via preload
    return await window.electronAPI.getSkillsForCharacter(character);
  } catch (error) {
    console.error('Error fetching skills:', error);
    return [];
  }
};

export const fetchAutoBuildDeck = async (character: string, skill: CardData): Promise<string[]> => {
  try {
    // @ts-expect-error injected via preload
    return await window.electronAPI.autoBuildDeck(character, skill);
  } catch (error) {
    console.error('Error auto building deck:', error);
    return [];
  }
};
