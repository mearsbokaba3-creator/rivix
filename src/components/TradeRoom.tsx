import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { ArrowLeftRight, Check, X, Send, UserSearch, Info, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatCurrency } from '../lib/utils';
import { INITIAL_ITEMS } from '../constants';
import { Trade, InventoryItem, Item } from '../types';

export const TradeRoom: React.FC = () => {
  const { trades, currentUser, market, respondToTrade, createTrade } = useGame();
  const [showNewTrade, setShowNewTrade] = useState(false);
  const [targetUserId, setTargetUserId] = useState('');
  const [offeredCoins, setOfferedCoins] = useState(0);
  const [requestedCoins, setRequestedCoins] = useState(0);
  const [offeredItems, setOfferedItems] = useState<InventoryItem[]>([]);
  const [requestedItems, setRequestedItems] = useState<InventoryItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreateTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !targetUserId) return;
    setIsSubmitting(true);
    try {
      await createTrade({
        senderId: currentUser.userId,
        senderName: currentUser.name,
        receiverId: targetUserId,
        receiverName: 'Node.' + targetUserId.slice(0, 4),
        offeredItems,
        requestedItems,
        offeredCoins,
        requestedCoins,
        status: 'pending',
      });
      setShowNewTrade(false);
      setTargetUserId('');
      setOfferedItems([]);
      setRequestedItems([]);
      setOfferedCoins(0);
      setRequestedCoins(0);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleItemSelection = (itemId: string, list: InventoryItem[], setList: React.Dispatch<React.SetStateAction<InventoryItem[]>>) => {
    const existing = list.find(i => i.itemId === itemId);
    if (existing) {
      setList(list.filter(i => i.itemId !== itemId));
    } else {
      setList([...list, { itemId, quantity: 1 }]);
    }
  };

  return (
    <div className="space-y-10 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight font-rounded">Trading Protocol Hub</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Peer-to-Peer Value Exchange System</p>
        </div>
        <button 
          onClick={() => setShowNewTrade(true)}
          className="bg-indigo-500 hover:bg-indigo-600 text-white font-black py-4 px-8 rounded-2xl shadow-[0px_4px_0px_0px_#312E81] transition-all flex items-center gap-3 text-xs uppercase tracking-widest active:translate-y-1 active:shadow-none"
        >
          <Send size={18} strokeWidth={3} /> Initiate Protocol
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Pending Requests */}
        <div className="md:col-span-8 space-y-6">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
            Incoming Signals ({trades.length})
          </h3>
          {trades.length === 0 ? (
            <div className="bg-white border-4 border-dashed border-slate-200 rounded-[3rem] py-20 flex flex-col items-center justify-center space-y-6 text-slate-300">
              <RefreshCw size={48} className="opacity-20 animate-spin-slow" />
              <p className="font-black uppercase tracking-[0.2em] text-xs">Awaiting External Requests</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {trades.map((trade) => (
                <TradeCard key={trade.tradeId} trade={trade} onRespond={respondToTrade} />
              ))}
            </div>
          )}
        </div>

        {/* Global Trade Feed (Simplified for demo) */}
        <div className="md:col-span-4 space-y-6">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
            Secure Node Info
          </h3>
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-8 border-4 border-slate-800 neo-shadow">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-3xl border-2 border-slate-700 shadow-inner">🛡️</div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-indigo-300 mb-1">Safety Protocol</p>
                <p className="text-[11px] text-slate-400 font-bold leading-tight">Always verify atomic swap values before confirming authorization.</p>
              </div>
            </div>
            <div className="space-y-4">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b-2 border-slate-800 pb-2">Global Activity Log</p>
              <div className="space-y-3">
                {[
                  "Node.🦊 exchanged data cluster with Node.🐰",
                  "Node.🐻 initiated protocol with Node.🐣",
                  "Node.🐧 broadcasted asset availability",
                  "Relay.Hub synchronized world state"
                ].map((txt, i) => (
                  <div key={i} className="text-[9px] font-bold text-slate-500 flex items-center gap-2">
                    <span className="w-1 h-1 bg-indigo-500 rounded-full" /> {txt}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Trade Modal */}
      <AnimatePresence>
        {showNewTrade && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="bg-indigo-600 p-8 text-white">
                <h3 className="text-2xl font-bold font-rounded">Create Trade Proposal</h3>
                <p className="text-indigo-100 text-sm font-medium">Send a secure trade request to another player.</p>
              </div>
              <form onSubmit={handleCreateTrade} className="p-8 space-y-6">
                <div>
                  <label className="text-xs font-black text-slate-400 uppercase tracking-wider block mb-2">Receiver ID (demo: use any string)</label>
                  <div className="relative">
                    <UserSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      required
                      value={targetUserId}
                      onChange={(e) => setTargetUserId(e.target.value)}
                      placeholder="Enter explorer ID..."
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider block mb-2">You Give (Coins)</label>
                    <input 
                      type="number" 
                      value={offeredCoins}
                      onChange={(e) => setOfferedCoins(Number(e.target.value))}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-black text-slate-400 uppercase tracking-wider block mb-2">You Want (Coins)</label>
                    <input 
                      type="number" 
                      value={requestedCoins}
                      onChange={(e) => setRequestedCoins(Number(e.target.value))}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-wider block">Include Items in Trade</label>
                  <div className="grid grid-cols-4 gap-2">
                    {INITIAL_ITEMS.map((item) => {
                      const isOffered = offeredItems.some(i => i.itemId === item.itemId);
                      const isRequested = requestedItems.some(i => i.itemId === item.itemId);
                      return (
                        <div key={item.itemId} className="flex flex-col gap-1">
                          <button
                            type="button"
                            onClick={() => toggleItemSelection(item.itemId, offeredItems, setOfferedItems)}
                            className={cn(
                              "aspect-square rounded-xl border-2 flex items-center justify-center text-xl transition-all",
                              isOffered ? "bg-emerald-50 border-emerald-500 shadow-inner" : "bg-white border-slate-100 hover:border-slate-200"
                            )}
                            title={`Offer ${item.name}`}
                          >
                            {item.icon || '🎁'}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleItemSelection(item.itemId, requestedItems, setRequestedItems)}
                            className={cn(
                              "py-1 rounded-lg border-2 text-[8px] font-black uppercase tracking-tighter transition-all",
                              isRequested ? "bg-rose-50 border-rose-500 text-rose-500" : "bg-slate-50 border-slate-100 text-slate-400"
                            )}
                          >
                            {isRequested ? 'Requested' : 'Request'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowNewTrade(false)}
                    className="flex-1 py-4 rounded-2xl font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-4 rounded-2xl font-black text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Sending...' : 'Send Request 🚀'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TradeCard: React.FC<{ trade: Trade, onRespond: (id: string, s: 'accepted' | 'rejected') => void }> = ({ trade, onRespond }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleResponse = async (status: 'accepted' | 'rejected') => {
    setIsProcessing(true);
    try {
      await onRespond(trade.tradeId, status);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-[2rem] p-8 border-4 border-slate-100 neo-shadow space-y-6 flex flex-col"
    >
      <div className="flex justify-between items-center pb-4 border-b-2 border-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 border-2 border-indigo-100 rounded-xl flex items-center justify-center text-lg">👤</div>
          <div>
            <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{trade.senderName}</p>
            <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Signal Source: {trade.senderId.slice(0, 8)}</p>
          </div>
        </div>
        <div className="text-[9px] font-black text-indigo-500 uppercase tracking-widest animate-pulse">Live Signal</div>
      </div>

      <div className="flex items-center justify-between gap-4 py-4">
        <div className="flex-1 space-y-3">
           <div className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-100 shadow-inner text-center">
             <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-2">Offered Assets</p>
             <p className="text-sm font-black text-emerald-600"> {trade.offeredCoins.toLocaleString()}C</p>
           </div>
           {trade.offeredItems.length > 0 && (
             <div className="flex flex-wrap justify-center gap-1">
               {trade.offeredItems.map(item => {
                 const details = INITIAL_ITEMS.find(i => i.itemId === item.itemId);
                 return (
                   <div key={item.itemId} className="w-8 h-8 bg-white border-2 border-slate-100 rounded-lg flex items-center justify-center text-sm shadow-sm" title={details?.name}>
                     {details?.icon || '🎁'}
                   </div>
                 );
               })}
             </div>
           )}
        </div>

        <div className="w-10 h-10 bg-indigo-500 border-4 border-white neo-shadow-sm rounded-full flex items-center justify-center text-white rotate-12 shrink-0">
          <ArrowLeftRight size={16} strokeWidth={3} />
        </div>

        <div className="flex-1 space-y-3">
           <div className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-100 shadow-inner text-center">
             <p className="text-[8px] font-black uppercase tracking-widest text-slate-400 mb-2">Requested Value</p>
             <p className="text-sm font-black text-rose-600">{trade.requestedCoins.toLocaleString()}C</p>
           </div>
           {trade.requestedItems.length > 0 && (
             <div className="flex flex-wrap justify-center gap-1">
               {trade.requestedItems.map(item => {
                 const details = INITIAL_ITEMS.find(i => i.itemId === item.itemId);
                 return (
                   <div key={item.itemId} className="w-8 h-8 bg-white border-2 border-slate-100 rounded-lg flex items-center justify-center text-sm shadow-sm" title={details?.name}>
                     {details?.icon || '🎁'}
                   </div>
                 );
               })}
             </div>
           )}
        </div>
      </div>

      <div className="flex gap-3 mt-auto">
        <button 
          disabled={isProcessing}
          onClick={() => handleResponse('rejected')}
          className="flex-1 py-4 rounded-xl font-black bg-white text-slate-400 border-2 border-slate-100 hover:text-rose-500 hover:border-rose-100 transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest"
        >
          <X size={14} strokeWidth={4} /> Reject
        </button>
        <button 
          disabled={isProcessing}
          onClick={() => handleResponse('accepted')}
          className="flex-1 py-4 rounded-xl font-black bg-emerald-500 text-white shadow-[0px_4px_0px_0px_#065F46] hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest active:translate-y-1 active:shadow-none"
        >
          <Check size={14} strokeWidth={4} /> {isProcessing ? 'SYNC...' : 'Authorize'}
        </button>
      </div>
    </motion.div>
  );
};
