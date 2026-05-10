import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { ArrowLeftRight, Check, X, Send, UserSearch, Info, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatCurrency, getRarityStyles } from '../lib/utils';
import { INITIAL_ITEMS } from '../constants';
import { Trade, InventoryItem, Item } from '../types';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 20 },
  show: { opacity: 1, scale: 1, y: 0 }
};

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
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border-4 border-dashed border-slate-200 rounded-[3rem] py-20 flex flex-col items-center justify-center space-y-6 text-slate-300"
            >
              <RefreshCw size={48} className="opacity-20 animate-spin-slow" />
              <p className="font-black uppercase tracking-[0.2em] text-xs">Awaiting External Requests</p>
            </motion.div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              {trades.map((trade) => (
                <TradeCard key={trade.tradeId} trade={trade} onRespond={respondToTrade} />
              ))}
            </motion.div>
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
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden my-8"
            >
              <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="text-2xl font-black uppercase tracking-tight">Initiate Value Swap</h3>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Cross-Node Asset Distribution Protocol</p>
                </div>
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <ArrowLeftRight size={80} strokeWidth={3} />
                </div>
              </div>

              <form onSubmit={handleCreateTrade} className="p-8 space-y-8">
                {/* Receiver Info */}
                <div className="p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl space-y-4">
                  <div className="flex items-center gap-2">
                    <UserSearch size={14} className="text-indigo-500" strokeWidth={3} />
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Identify Target Node</label>
                  </div>
                  <input 
                    type="text" 
                    required
                    value={targetUserId}
                    onChange={(e) => setTargetUserId(e.target.value)}
                    placeholder="Enter Explorer Identifier..."
                    className="w-full px-5 py-4 bg-white border-2 border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 focus:outline-none font-bold text-sm transition-all shadow-sm"
                  />
                </div>

                {/* Coin Exchange Section */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-emerald-500 uppercase tracking-widest ml-1">You Transmit (Coins)</label>
                    <div className="relative">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-emerald-500">C</div>
                      <input 
                        type="number" 
                        min="0"
                        value={offeredCoins}
                        onChange={(e) => setOfferedCoins(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-10 pr-5 py-4 bg-emerald-50/30 border-2 border-emerald-100/50 rounded-2xl focus:border-emerald-500 focus:outline-none font-black text-emerald-700"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-rose-500 uppercase tracking-widest ml-1">You Collect (Coins)</label>
                    <div className="relative">
                      <div className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-rose-500">C</div>
                      <input 
                        type="number"
                        min="0"
                        value={requestedCoins}
                        onChange={(e) => setRequestedCoins(Math.max(0, Number(e.target.value)))}
                        className="w-full pl-10 pr-5 py-4 bg-rose-50/30 border-2 border-rose-100/50 rounded-2xl focus:border-rose-500 focus:outline-none font-black text-rose-700"
                      />
                    </div>
                  </div>
                </div>

                {/* Item Matrix */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hardware & Raw Assets</label>
                    <div className="flex items-center gap-4 text-[9px] font-black uppercase">
                      <span className="flex items-center gap-1.5 text-emerald-500"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Transmitting</span>
                      <span className="flex items-center gap-1.5 text-rose-500"><div className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Collecting</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {INITIAL_ITEMS.map((item) => {
                      const isOffered = offeredItems.some(i => i.itemId === item.itemId);
                      const isRequested = requestedItems.some(i => i.itemId === item.itemId);
                      const styles = getRarityStyles(item.rarity);
                      return (
                        <div key={item.itemId} className="space-y-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isRequested) toggleItemSelection(item.itemId, requestedItems, setRequestedItems);
                              toggleItemSelection(item.itemId, offeredItems, setOfferedItems);
                            }}
                            className={cn(
                              "w-full aspect-square rounded-2xl border-4 flex items-center justify-center text-2xl transition-all relative group overflow-hidden",
                              isOffered ? cn(styles.bg, styles.border, "shadow-lg scale-105") : "bg-white border-slate-100 hover:border-slate-200"
                            )}
                          >
                            <div className={cn("absolute inset-0 opacity-10 blur-xl bg-current transition-opacity", isOffered ? "opacity-30" : "opacity-0")} />
                            <span className="relative z-10">{item.icon || '🎁'}</span>
                            <div className="absolute inset-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
                            {isOffered && (
                              <div className="absolute -top-1 -right-1 bg-emerald-500 text-white p-0.5 rounded-md shadow-md z-20">
                                <Check size={8} strokeWidth={4} />
                              </div>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (isOffered) toggleItemSelection(item.itemId, offeredItems, setOfferedItems);
                              toggleItemSelection(item.itemId, requestedItems, setRequestedItems);
                            }}
                            className={cn(
                              "w-full py-1.5 rounded-xl border-2 text-[8px] font-black uppercase tracking-tighter transition-all",
                              isRequested ? "bg-rose-500 border-rose-500 text-white shadow-md scale-105" : "bg-slate-50 border-slate-100 text-slate-400"
                            )}
                          >
                            {isRequested ? 'Selected' : 'Collect'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Protocol Execution Controls */}
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowNewTrade(false)}
                    className="flex-1 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-400 bg-slate-50 hover:bg-slate-100 border-2 border-slate-100 transition-all"
                  >
                    Abort
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting || !targetUserId}
                    className="flex-1 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest text-white bg-indigo-600 hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all disabled:opacity-50 active:translate-y-1 active:shadow-none"
                  >
                    {isSubmitting ? 'Transmitting Signal...' : 'Broadcast Protocol 📡'}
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
  const [showConfirm, setShowConfirm] = useState<'accepted' | 'rejected' | null>(null);

  const handleResponse = async (status: 'accepted' | 'rejected') => {
    setIsProcessing(true);
    try {
      await onRespond(trade.tradeId, status);
      setShowConfirm(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <motion.div 
        variants={itemVariants}
        whileHover={{ y: -5 }}
        className="bg-white rounded-[2rem] p-8 border-4 border-slate-100 neo-shadow space-y-6 flex flex-col relative overflow-hidden"
      >
        <div className="flex justify-between items-center pb-4 border-b-2 border-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 border-2 border-indigo-100 rounded-xl flex items-center justify-center text-lg">👤</div>
            <div>
              <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{trade.senderName}</p>
              <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Node: {trade.senderId.slice(0, 8)}</p>
            </div>
          </div>
          <div className="px-3 py-1 bg-indigo-50 text-[9px] font-black text-indigo-500 uppercase tracking-widest rounded-full border border-indigo-100">
            Pending Signal
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 py-2">
          {/* Offered Section */}
          <div className="bg-emerald-50/50 rounded-2xl p-5 border-2 border-emerald-100/50 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Assets Offered</p>
              <span className="text-xs font-black text-emerald-700">+{trade.offeredCoins.toLocaleString()} <span className="text-[10px] opacity-70">C</span></span>
            </div>
            {trade.offeredItems.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {trade.offeredItems.map(item => {
                  const details = INITIAL_ITEMS.find(i => i.itemId === item.itemId);
                  const styles = getRarityStyles(details?.rarity || 'Common');
                  return (
                    <div key={item.itemId} className={cn("flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 shadow-sm transition-all overflow-hidden relative", styles.bg, styles.border)} title={details?.name}>
                      <div className="absolute inset-0 opacity-10 blur-md bg-current" />
                      <span className="text-lg relative z-10">{details?.icon || '🎁'}</span>
                      <span className="text-[10px] font-black text-slate-600 relative z-10">x{item.quantity}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-center -my-6 relative z-10">
            <div className="w-10 h-10 bg-white border-4 border-slate-100 neo-shadow-sm rounded-full flex items-center justify-center text-slate-400 rotate-90">
              <ArrowLeftRight size={16} strokeWidth={3} />
            </div>
          </div>

          {/* Requested Section */}
          <div className="bg-rose-50/50 rounded-2xl p-5 border-2 border-rose-100/50 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-widest text-rose-600">Requested Value</p>
              <span className="text-xs font-black text-rose-700">-{trade.requestedCoins.toLocaleString()} <span className="text-[10px] opacity-70">C</span></span>
            </div>
            {trade.requestedItems.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {trade.requestedItems.map(item => {
                  const details = INITIAL_ITEMS.find(i => i.itemId === item.itemId);
                  const styles = getRarityStyles(details?.rarity || 'Common');
                  return (
                    <div key={item.itemId} className={cn("flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 shadow-sm transition-all overflow-hidden relative", styles.bg, styles.border)} title={details?.name}>
                      <div className="absolute inset-0 opacity-10 blur-md bg-current" />
                      <span className="text-lg relative z-10">{details?.icon || '🎁'}</span>
                      <span className="text-[10px] font-black text-slate-600 relative z-10">x{item.quantity}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-4 mt-auto">
          <button 
            disabled={isProcessing}
            onClick={() => setShowConfirm('rejected')}
            className="flex-1 py-4 rounded-xl font-black bg-white text-slate-400 border-2 border-slate-200 hover:text-rose-500 hover:border-rose-200 hover:bg-rose-50 transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest"
          >
            <X size={14} strokeWidth={4} /> Reject
          </button>
          <button 
            disabled={isProcessing}
            onClick={() => setShowConfirm('accepted')}
            className="flex-1 py-4 rounded-xl font-black bg-indigo-600 text-white shadow-[0px_4px_0px_0px_#312E81] hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest active:translate-y-1 active:shadow-none"
          >
            <Check size={14} strokeWidth={4} /> Authorize Swap
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[60] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-10 text-center space-y-8"
            >
              <div className={cn(
                "w-20 h-20 mx-auto rounded-3xl flex items-center justify-center text-4xl shadow-lg",
                showConfirm === 'accepted' ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
              )}>
                {showConfirm === 'accepted' ? <Check size={40} strokeWidth={4} /> : <X size={40} strokeWidth={4} />}
              </div>
              
              <div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Confirm Authorization?</h3>
                <p className="text-xs font-bold text-slate-400 mt-2 leading-relaxed uppercase">
                  {showConfirm === 'accepted' 
                    ? "Verify items and coins before protocol execution. This action is atomic and irreversible."
                    : "Are you sure you want to terminate this signal sequence?"}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <button 
                  disabled={isProcessing}
                  onClick={() => handleResponse(showConfirm)}
                  className={cn(
                    "w-full py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg transition-all",
                    showConfirm === 'accepted' ? "bg-emerald-500 text-white shadow-emerald-200" : "bg-rose-500 text-white shadow-rose-200"
                  )}
                >
                  {isProcessing ? 'Synchronizing...' : `Yes, ${showConfirm === 'accepted' ? 'Authorize' : 'Terminate'}`}
                </button>
                <button 
                  onClick={() => setShowConfirm(null)}
                  className="w-full py-5 rounded-2xl font-black text-xs text-slate-400 uppercase tracking-[0.2em] bg-slate-50 hover:bg-slate-100 transition-all"
                >
                  Return to Hub
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
