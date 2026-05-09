import { Item, Rarity } from "./types";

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
