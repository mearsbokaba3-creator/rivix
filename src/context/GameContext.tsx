import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onSnapshot, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  orderBy, 
  limit,
  updateDoc,
  Timestamp,
  getDocs,
  writeBatch,
  serverTimestamp
} from 'firebase/firestore';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth, db, OperationType, handleFirestoreError } from '../lib/firebase';
import { User, MarketItem, Trade, WorldEvent, WorldState } from '../types';
import { ACHIEVEMENTS, INITIAL_ITEMS } from '../constants';
import { generateWorldEvent, generateMarketUpdates } from '../lib/gemini';

interface GameContextType {
  currentUser: User | null;
  loading: boolean;
  market: MarketItem[];
  trades: Trade[];
  recentEvents: WorldEvent[];
  worldState: WorldState | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
  buyItem: (itemId: string, quantity: number) => Promise<void>;
  sellItem: (itemId: string, quantity: number) => Promise<void>;
  createTrade: (tradeData: Partial<Trade>) => Promise<void>;
  respondToTrade: (tradeId: string, status: 'accepted' | 'rejected') => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [market, setMarket] = useState<MarketItem[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [recentEvents, setRecentEvents] = useState<WorldEvent[]>([]);
  const [worldState, setWorldState] = useState<WorldState | null>(null);

  // Initialize Auth
  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (!user) {
        setCurrentUser(null);
        setLoading(false);
      }
    });
  }, []);

  // Sync User Data
  useEffect(() => {
    if (!fbUser) return;

    const userRef = doc(db, 'users', fbUser.uid);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        setCurrentUser(snapshot.data() as User);
        setLoading(false);
      } else {
    // Initialize user with server side timestamps if possible, but rules currently allow partials
    const newUser: any = {
      userId: fbUser.uid,
      name: fbUser.displayName || 'Trainee Trader',
      avatar: '🦊',
      level: 1,
      coins: 1000,
      inventory: [],
      achievements: [],
      completedTrades: 0,
      hasSeenTutorial: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    setDoc(userRef, newUser).catch(err => handleFirestoreError(err, OperationType.WRITE, 'users/' + fbUser.uid));
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'users/' + fbUser.uid);
    });

    return unsubscribe;
  }, [fbUser]);

  // Sync Market
  useEffect(() => {
    const q = query(collection(db, 'market'), orderBy('itemId'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => doc.data() as MarketItem);
      if (items.length === 0) {
        // Seed market if empty
        seedMarket();
      } else {
        setMarket(items);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'market');
    });

    return unsubscribe;
  }, []);

  // Sync Trades
  useEffect(() => {
    if (!fbUser) return;
    const q = query(
      collection(db, 'trades'), 
      where('receiverId', '==', fbUser.uid),
      where('status', '==', 'pending')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTrades(snapshot.docs.map(doc => ({ tradeId: doc.id, ...doc.data() } as Trade)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'trades');
    });
    return unsubscribe;
  }, [fbUser]);

  // Sync World Events
  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('timestamp', 'desc'), limit(10));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setRecentEvents(snapshot.docs.map(doc => doc.data() as WorldEvent));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'events');
    });
    return unsubscribe;
  }, []);

  // Sync World State and Event Loop
  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'world_state', 'current'), async (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as WorldState;
        setWorldState(data);
        
        // Check if it's time for a new event (e.g. every hour)
        if (Date.now() > data.nextEventTime) {
          triggerNewWorldEvent(data.worldMood);
        }
      } else {
        // Initialize world state
        const initialWorld: WorldState = {
          lastEventId: '',
          nextEventTime: Date.now() + 1000 * 60 * 15, // Test: 15 mins for first event
          worldMood: 'Calm and steady',
        };
        setDoc(doc(db, 'world_state', 'current'), initialWorld);
      }
    });
    return unsubscribe;
  }, []);

  const seedMarket = async () => {
    const batch = writeBatch(db);
    INITIAL_ITEMS.forEach(item => {
      const marketItem: MarketItem = {
        ...item,
        currentPrice: item.basePrice,
        demandLevel: 50,
        supplyLevel: 50,
        priceTrend: 'stable',
        updatedAt: Date.now(),
      };
      batch.set(doc(db, 'market', item.itemId), marketItem);
    });
    await batch.commit();
  };

  const triggerNewWorldEvent = async (mood: string) => {
    try {
      const eventData = await generateWorldEvent(mood);
      const eventId = doc(collection(db, 'events')).id;
      const fullEvent: WorldEvent = {
        ...eventData,
        eventId,
        timestamp: Date.now(),
      } as WorldEvent;

      const batch = writeBatch(db);
      batch.set(doc(db, 'events', eventId), fullEvent);
      
      // Update market prices based on event
      const updatedMarket = await generateMarketUpdates(market, fullEvent);
      updatedMarket.forEach(item => {
        batch.update(doc(db, 'market', item.itemId), { ...item });
      });

      // Update world state
      batch.update(doc(db, 'world_state', 'current'), {
        lastEventId: eventId,
        nextEventTime: Date.now() + 1000 * 60 * 60, // Next event in 1 hour
        worldMood: eventData.title || 'Dynamic',
      });

      await batch.commit();
    } catch (error) {
      console.error("Failed to trigger world event", error);
    }
  };

  const signIn = async () => {
    const { signInWithGoogle } = await import('../lib/firebase');
    await signInWithGoogle();
  };

  const signOutUser = async () => {
    await auth.signOut();
  };

  const calculateAchievementUpdates = (user: User, data: Partial<User>) => {
    const updatedUser = { ...user, ...data };
    const newAchievements = [...(updatedUser.achievements || [])];
    let coinsBonus = 0;
    
    ACHIEVEMENTS.forEach(ach => {
      if (newAchievements.some(a => a.achievementId === ach.id)) return;
      
      let unlocked = false;
      if (ach.id === 'diamond_hands' && updatedUser.inventory.some(i => i.itemId === 'diamond' && i.quantity >= 1)) {
        unlocked = true;
      } else if (ach.id === 'market_tycoon' && updatedUser.coins >= 10000) {
        unlocked = true;
      } else if (ach.id === 'apple_best_friend' && updatedUser.inventory.some(i => i.itemId === 'apple' && i.quantity >= 50)) {
        unlocked = true;
      } else if (ach.id === 'ancient_archaeologist' && updatedUser.inventory.some(i => i.itemId === 'artifact' && i.quantity >= 3)) {
        unlocked = true;
      } else if (ach.id === 'master_negotiator' && updatedUser.completedTrades >= 10) {
        unlocked = true;
      }
      
      if (unlocked) {
        newAchievements.push({ achievementId: ach.id, unlockedAt: Date.now() });
        if (ach.rewardType === 'coins') {
          coinsBonus += ach.rewardValue as number;
        }
      }
    });

    return {
      achievements: newAchievements,
      coins: (data.coins !== undefined ? data.coins : updatedUser.coins) + coinsBonus,
    };
  };

  const updateUser = async (data: Partial<User>) => {
    if (!fbUser || !currentUser) return;
    const updates = calculateAchievementUpdates(currentUser, data);
    
    const finalUpdate: any = { 
      ...data, 
      updatedAt: serverTimestamp() 
    };

    // Ensure we satisfy the rules if the existing user is missing these fields
    if (currentUser.achievements === undefined) {
      finalUpdate.achievements = updates.achievements;
    }
    if (currentUser.completedTrades === undefined) {
      finalUpdate.completedTrades = 0;
    }

    // Only include achievements if they actually changed (size or content)
    if (finalUpdate.achievements === undefined && JSON.stringify(updates.achievements) !== JSON.stringify(currentUser.achievements)) {
      finalUpdate.achievements = updates.achievements;
    }

    // Only include coins if they actually changed
    if (finalUpdate.coins === undefined && updates.coins !== currentUser.coins) {
      finalUpdate.coins = updates.coins;
    }

    await updateDoc(doc(db, 'users', fbUser.uid), finalUpdate);
  };

  const buyItem = async (itemId: string, quantity: number) => {
    if (!currentUser) return;
    const item = market.find(i => i.itemId === itemId);
    if (!item) return;

    const totalCost = item.currentPrice * quantity;
    if (currentUser.coins < totalCost) throw new Error("Not enough coins!");

    const newInventory = [...currentUser.inventory];
    const existingIndex = newInventory.findIndex(i => i.itemId === itemId);
    if (existingIndex >= 0) {
      newInventory[existingIndex].quantity += quantity;
    } else {
      newInventory.push({ itemId, quantity });
    }

    await updateUser({
      coins: currentUser.coins - totalCost,
      inventory: newInventory,
    });
  };

  const sellItem = async (itemId: string, quantity: number) => {
    if (!currentUser) return;
    const item = market.find(i => i.itemId === itemId);
    if (!item) return;

    const invItem = currentUser.inventory.find(i => i.itemId === itemId);
    if (!invItem || invItem.quantity < quantity) throw new Error("Not enough items in inventory!");

    const earn = Math.floor(item.currentPrice * 0.9 * quantity); // 10% market fee
    
    const newInventory = currentUser.inventory
      .map(i => i.itemId === itemId ? { ...i, quantity: i.quantity - quantity } : i)
      .filter(i => i.quantity > 0);

    await updateUser({
      coins: currentUser.coins + earn,
      inventory: newInventory,
    });
  };

  const createTrade = async (tradeData: Partial<Trade>) => {
    if (!fbUser) return;
    const tradeId = doc(collection(db, 'trades')).id;
    await setDoc(doc(db, 'trades', tradeId), {
      ...tradeData,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
  };

  const respondToTrade = async (tradeId: string, status: 'accepted' | 'rejected') => {
    if (!currentUser) return;
    const tradeRef = doc(db, 'trades', tradeId);
    const tradeSnap = await getDoc(tradeRef);
    if (!tradeSnap.exists()) return;
    
    const trade = tradeSnap.data() as Trade;

    if (status === 'accepted') {
      // Execute trade logic (swap items and coins)
      const batch = writeBatch(db);
      
      const senderRef = doc(db, 'users', trade.senderId);
      const receiverRef = doc(db, 'users', trade.receiverId);
      
      const senderSnap = await getDoc(senderRef);
      if (!senderSnap.exists()) return;
      const sender = senderSnap.data() as User;

      // Validate again
      if (sender.coins < trade.offeredCoins || currentUser.coins < trade.requestedCoins) {
         throw new Error("One of the traders no longer has enough coins.");
      }
      
      // Update inventory and coins for both
      // (This logic needs to be robust, ideally in a transaction)
      // For simplicity in this demo, we'll do basic inventory updates
      
      const updatedSenderInventory = processInventory(sender.inventory, trade.requestedItems, trade.offeredItems);
      const updatedReceiverInventory = processInventory(currentUser.inventory, trade.offeredItems, trade.requestedItems);

      const senderUpdate = {
        coins: sender.coins - trade.offeredCoins + trade.requestedCoins,
        inventory: updatedSenderInventory,
        completedTrades: (sender.completedTrades || 0) + 1,
      };
      const senderAchUpdates = calculateAchievementUpdates(sender, senderUpdate);

      const receiverUpdate = {
        coins: currentUser.coins - trade.requestedCoins + trade.offeredCoins,
        inventory: updatedReceiverInventory,
        completedTrades: (currentUser.completedTrades || 0) + 1,
      };
      const receiverAchUpdates = calculateAchievementUpdates(currentUser, receiverUpdate);

      batch.update(senderRef, {
        ...senderUpdate,
        ...senderAchUpdates,
        updatedAt: serverTimestamp()
      });

      batch.update(receiverRef, {
        ...receiverUpdate,
        ...receiverAchUpdates,
        updatedAt: serverTimestamp()
      });

      batch.update(tradeRef, { status: 'accepted' });
      await batch.commit();
    } else {
      await updateDoc(tradeRef, { status: 'rejected' });
    }
  };

  const processInventory = (current: any[], add: any[], remove: any[]) => {
    let inv = [...current];
    // Remove items
    remove.forEach(r => {
      const idx = inv.findIndex(i => i.itemId === r.itemId);
      if (idx >= 0) {
        inv[idx].quantity -= r.quantity;
      }
    });
    inv = inv.filter(i => i.quantity > 0);
    // Add items
    add.forEach(a => {
      const idx = inv.findIndex(i => i.itemId === a.itemId);
      if (idx >= 0) {
        inv[idx].quantity += a.quantity;
      } else {
        inv.push({ ...a });
      }
    });
    return inv;
  };

  return (
    <GameContext.Provider value={{ 
      currentUser, 
      loading, 
      market, 
      trades, 
      recentEvents, 
      worldState,
      signIn, 
      signOut: signOutUser, 
      updateUser,
      buyItem,
      sellItem,
      createTrade,
      respondToTrade
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
