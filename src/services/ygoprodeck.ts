export interface CardData {
  id: number;
  name: string;
  type: string;
  frameType: string;
  desc: string;
  atk?: number;
  def?: number;
  level?: number;
  race: string;
  attribute?: string;
  archetype?: string;
  card_images: {
    id: number;
    image_url: string;
    image_url_small: string;
    image_url_cropped: string;
  }[];
  banlist_info?: {
    ban_tcg?: string;
    ban_ocg?: string;
    ban_goat?: string;
    ban_duel_links?: string; // 'Banned', 'Limited 1', 'Limited 2', 'Limited 3'
  };
}

export const fetchDuelLinksCards = async (): Promise<CardData[]> => {
  try {
    const response = await fetch('https://db.ygoprodeck.com/api/v7/cardinfo.php?format=Duel Links');
    if (!response.ok) throw new Error('Failed to fetch cards');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching cards:', error);
    return [];
  }
};
