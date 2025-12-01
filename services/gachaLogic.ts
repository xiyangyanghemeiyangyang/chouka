import { Banner, Character, PityState, PullResult, Rarity } from '../types';

// Constants based on typical Gacha rates (e.g., Genshin/HSR style)
const PROB_5_BASE = 0.006; // 0.6%
const PROB_4_BASE = 0.051; // 5.1%
const SOFT_PITY_START_5 = 74;
const HARD_PITY_5 = 90;
const HARD_PITY_4 = 10;

// Helper: Get current probability for 5* based on pity
const getProbability5 = (pityCounter: number): number => {
  if (pityCounter >= HARD_PITY_5 - 1) return 1.0; // Guaranteed at 90 (index 89+)
  if (pityCounter < SOFT_PITY_START_5) return PROB_5_BASE;
  // Linear increase after soft pity
  return PROB_5_BASE + (pityCounter - SOFT_PITY_START_5 + 1) * 0.06;
};

// Helper: Get current probability for 4* based on pity
const getProbability4 = (pityCounter: number): number => {
  if (pityCounter >= HARD_PITY_4 - 1) return 1.0; // Guaranteed at 10
  return PROB_4_BASE; // Usually flat until guaranteed, simplified here
};

export const performSinglePull = (
  banner: Banner,
  currentPity: PityState
): { result: Character; nextPity: PityState } => {
  const { pityCounter5, pityCounter4, guaranteedRateUp, totalPulls } = currentPity;
  
  const prob5 = getProbability5(pityCounter5);
  const roll = Math.random();

  let nextPity5 = pityCounter5 + 1;
  let nextPity4 = pityCounter4 + 1;
  let nextGuaranteed = guaranteedRateUp;
  let pulledChar: Character;

  // Check 5-Star
  if (roll < prob5) {
    nextPity5 = 0; // Reset 5* pity
    // 5* usually doesn't reset 4* pity in some systems, but to avoid 4* and 5* collision in same slot,
    // we treat this slot as occupied. The 4* pity continues incrementing or stays same?
    // Most games: getting a 5* increments 4* pity (you didn't get a 4*).
    
    // Determine which 5*
    const isRateUp = guaranteedRateUp || Math.random() < 0.5;
    
    if (isRateUp) {
      pulledChar = banner.featuredFiveStar;
      nextGuaranteed = false; // Reset to 50/50
    } else {
      // Lost 50/50 -> Standard 5* (Simulated by a generic pool or just a variant)
      // For this demo, we'll generate a "Standard" 5* on the fly or use a placeholder
      pulledChar = {
        id: 'standard_5_star_diluc_clone',
        name: 'Standard Knight',
        rarity: Rarity.FIVE_STAR,
        element: 'Physical',
        description: 'A sturdy knight from the standard pool.',
        isRateUp: false
      };
      nextGuaranteed = true; // Next is guaranteed
    }
  } 
  // Check 4-Star
  else {
    // We must normalize the 4* probability because we already failed the 5* check
    // However, simpler implementation: independent check if not 5*
    const prob4 = getProbability4(pityCounter4);
    // Re-roll for 4* logic or use remaining range?
    // Standard method: Hierarchical. If not 5*, check 4*.
    
    if (Math.random() < prob4) {
      nextPity4 = 0; // Reset 4* pity
      
      const isRateUp4 = Math.random() < 0.5;
      if (isRateUp4 && banner.featuredFourStars.length > 0) {
        const idx = Math.floor(Math.random() * banner.featuredFourStars.length);
        pulledChar = banner.featuredFourStars[idx];
      } else {
        // Standard 4*
        pulledChar = {
          id: 'standard_4_star_weapon',
          name: 'Iron Greatsword',
          rarity: Rarity.FOUR_STAR,
          element: 'None',
          description: 'A reliable standard weapon.',
          isRateUp: false
        };
      }
    } else {
      // 3-Star (Trash)
      if (banner.poolThreeStars.length > 0) {
        const idx = Math.floor(Math.random() * banner.poolThreeStars.length);
        pulledChar = banner.poolThreeStars[idx];
      } else {
        pulledChar = {
          id: 'trash_3_star',
          name: 'Debate Club',
          rarity: Rarity.THREE_STAR,
          element: 'None',
          description: 'Standard 3-star item.',
          isRateUp: false
        };
      }
    }
  }

  return {
    result: pulledChar,
    nextPity: {
      pityCounter5: nextPity5,
      pityCounter4: nextPity4,
      guaranteedRateUp: nextGuaranteed,
      totalPulls: totalPulls + 1
    }
  };
};

export const performMultiPull = (
  banner: Banner,
  currentPity: PityState,
  count: number = 10
): { results: Character[]; nextPity: PityState } => {
  const results: Character[] = [];
  let tempPity = { ...currentPity };

  for (let i = 0; i < count; i++) {
    const { result, nextPity } = performSinglePull(banner, tempPity);
    results.push(result);
    tempPity = nextPity;
  }

  return { results, nextPity: tempPity };
};