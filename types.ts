export enum Rarity {
  THREE_STAR = 3,
  FOUR_STAR = 4,
  FIVE_STAR = 5,
}

export interface Character {
  id: string;
  name: string;
  rarity: Rarity;
  element: string;
  description: string;
  isRateUp?: boolean; // For 5* and 4* rate ups
  imageUrl?: string;
}

export interface Banner {
  id: string;
  title: string;
  description: string;
  featuredFiveStar: Character;
  featuredFourStars: Character[];
  poolThreeStars: Character[]; // Generic pool
  themeColor: string;
}

export interface PullResult {
  id: string;
  character: Character;
  pityStateAtPull: PityState; // Snapshot for history
  timestamp: number;
  isNew: boolean; // Simplified inventory logic
}

export interface PityState {
  pityCounter5: number; // Count since last 5*
  pityCounter4: number; // Count since last 4*
  guaranteedRateUp: boolean; // "Big Pity" state: true if next 5* is guaranteed UP
  totalPulls: number;
}

export interface UserState {
  gems: number;
  inventory: Record<string, number>; // ID -> Count
  history: PullResult[];
}