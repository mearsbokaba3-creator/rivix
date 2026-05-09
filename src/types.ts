export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';
export type MarketTrend = 'up' | 'down' | 'stable';
export type TradeStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';
export type WorldEventType = 'boom' | 'shortage' | 'festival' | 'discovery' | 'disaster';

export interface InventoryItem {
  itemId: string;
  quantity: number;
}

export interface User {
  userId: string;
  name: string;
  avatar: string;
  level: number;
  coins: number;
  inventory: InventoryItem[];
  createdAt: number;
  updatedAt: number;
}

export interface Item {
  itemId: string;
  name: string;
  basePrice: number;
  rarity: Rarity;
  category: string;
  icon?: string;
}

export interface MarketItem {
  itemId: string;
  name: string;
  currentPrice: number;
  demandLevel: number;
  supplyLevel: number;
  priceTrend: MarketTrend;
  updatedAt: number;
  rarity: Rarity;
  category: string;
}

export interface Trade {
  tradeId: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  offeredItems: InventoryItem[];
  offeredCoins: number;
  requestedItems: InventoryItem[];
  requestedCoins: number;
  status: TradeStatus;
  createdAt: number;
}

export interface WorldEvent {
  eventId: string;
  title: string;
  description: string;
  type: WorldEventType;
  affectedItems: string[];
  priceModifier: number;
  timestamp: number;
}

export interface WorldState {
  lastEventId: string;
  nextEventTime: number;
  worldMood: string;
}
