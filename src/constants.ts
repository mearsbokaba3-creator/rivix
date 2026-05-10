import { Achievement, Item, Rarity } from "./types";

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'diamond_hands',
    title: 'Diamond Hands',
    criteria: 'Hold at least 1 Star Diamond',
    description: 'Acquire a legendary Star Diamond.',
    icon: '💎',
    rewardType: 'coins',
    rewardValue: 1000
  },
  {
    id: 'market_tycoon',
    title: 'Market Tycoon',
    criteria: 'Reach 10,000 Coins',
    description: 'Amass a significant fortune through savvy trading.',
    icon: '🎩',
    rewardType: 'badge',
    rewardValue: 'Rich Kid'
  },
  {
    id: 'apple_best_friend',
    title: "Nature's Best Friend",
    criteria: 'Collect 50 Red Apples',
    description: 'Become the primary supplier of fresh fruit.',
    icon: '🍎',
    rewardType: 'coins',
    rewardValue: 250
  },
  {
    id: 'master_negotiator',
    title: 'Master Negotiator',
    criteria: 'Complete 10 successful trades',
    description: 'Successfully trade items and coins with your peers.',
    icon: '🤝',
    rewardType: 'badge',
    rewardValue: 'Trusted Trader'
  },
  {
    id: 'ancient_archaeologist',
    title: 'Ancient Archaeologist',
    criteria: 'Hold 3 Ancient Cogs',
    description: 'Uncover multiple artifacts from a forgotten age.',
    icon: '⚙️',
    rewardType: 'cosmetic',
    rewardValue: 'Golden Aura'
  }
];

export const INITIAL_ITEMS: Item[] = [
  { itemId: 'wood', name: 'Oak Wood', basePrice: 10, rarity: 'Common', category: 'Materials', icon: '🪵' },
  { itemId: 'stone', name: 'Rough Stone', basePrice: 15, rarity: 'Common', category: 'Materials', icon: '🪨' },
  { itemId: 'apple', name: 'Red Apple', basePrice: 5, rarity: 'Common', category: 'Food', icon: '🍎' },
  { itemId: 'iron', name: 'Iron Ore', basePrice: 50, rarity: 'Uncommon', category: 'Materials', icon: '⛓️' },
  { itemId: 'crystal', name: 'Blue Crystal', basePrice: 200, rarity: 'Rare', category: 'Gems', icon: '💎' },
  { itemId: 'gold', name: 'Gold Nugget', basePrice: 500, rarity: 'Rare', category: 'Gems', icon: '💰' },
  { itemId: 'artifact', name: 'Ancient Cog', basePrice: 1500, rarity: 'Epic', category: 'Artifacts', icon: '⚙️' },
  { itemId: 'diamond', name: 'Star Diamond', basePrice: 5000, rarity: 'Legendary', category: 'Gems', icon: '✨' },
];

export const AVATARS = [
  '🦊', '🐰', '🦁', '🐻', '🐼', '🐨', '🐯', '🐸', '🐵', '🐣'
];
