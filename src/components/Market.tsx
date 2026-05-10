import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { Search, TrendingUp, TrendingDown, Minus, Plus, ShoppingCart, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, formatCurrency, getRarityStyles } from '../lib/utils';
import { MarketItem } from '../types';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export const Market: React.FC = () => {
  const { market, buyItem, sellItem, currentUser } = useGame();
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState<MarketItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [tradingMode, setTradingMode] = useState<'buy' | 'sell'>('buy');
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  const filteredMarket = market.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAction = async () => {
    if (!selectedItem) return;
    setIsProcessing(true);
    setMessage(null);
    try {
      if (tradingMode === 'buy') {
        await buyItem(selectedItem.itemId, quantity);
        setMessage({ text: 'TRANSACTION VERIFIED!', type: 'success' });
      } else {
        await sellItem(selectedItem.itemId, quantity);
        setMessage({ text: 'SALE COMPLETE!', type: 'success' });
      }
      setTimeout(() => setSelectedItem(null), 1500);
    } catch (error: any) {
      setMessage({ text: error.message || 'ENGINE ERROR', type: 'error' });
    } finally {
      setIsProcessing(false);
    }
  };

  const currentOwned = selectedItem ? 
    currentUser?.inventory.find(i => i.itemId === selectedItem.itemId)?.quantity || 0 
    : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Marketplace Engine</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Live Economic Simulation Active</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} strokeWidth={3} />
          <input 
            type="text" 
            placeholder="FILTER ITEMS..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border-4 border-slate-200 rounded-2xl focus:border-indigo-500 focus:outline-none neo-shadow-sm transition-all text-xs font-black uppercase tracking-widest"
          />
        </div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filteredMarket.map((item) => {
          const styles = getRarityStyles(item.rarity);
          return (
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              layoutId={item.itemId}
              key={item.itemId}
              onClick={() => {
                setSelectedItem(item);
                setQuantity(1);
                setTradingMode('buy');
                setMessage(null);
              }}
              className={cn(
                "bg-white p-6 rounded-[2.5rem] border-4 neo-shadow hover:-translate-y-1 transition-all cursor-pointer group flex flex-col gap-4 overflow-hidden relative",
                styles.border,
                styles.glow
              )}
            >
              <div className="flex justify-between items-start relative z-10">
                <div className={cn("w-16 h-16 rounded-[1.5rem] border-2 flex items-center justify-center text-3xl transition-colors shadow-inner relative overflow-hidden", styles.bg, styles.border)}>
                  <div className="absolute inset-0 opacity-10 blur-lg bg-current" />
                  <span className="relative z-10">{item.icon || '🎁'}</span>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className={cn("flex items-center gap-1 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border-2", styles.badge)}>
                    {item.rarity}
                  </div>
                  <div className={cn(
                    "flex items-center gap-1 text-[10px] font-black tracking-widest",
                    item.priceTrend === 'up' ? "text-emerald-500" : item.priceTrend === 'down' ? "text-rose-500" : "text-slate-400"
                  )}>
                    {item.priceTrend === 'up' && <TrendingUp size={14} strokeWidth={3} />}
                    {item.priceTrend === 'down' && <TrendingDown size={14} strokeWidth={3} />}
                    {item.priceTrend === 'stable' && <Minus size={14} strokeWidth={3} />}
                    {item.priceTrend.toUpperCase()}
                  </div>
                </div>
              </div>

              <div className="relative z-10">
                <h3 className="font-black text-lg text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{item.name}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.category}</p>
              </div>

              <div className="mt-auto pt-4 border-t-2 border-slate-50 flex justify-between items-center relative z-10">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Price</span>
                <span className="text-xl font-black text-slate-900 tabular-nums">
                  {item.currentPrice.toLocaleString()} <span className="text-xs text-slate-400">C</span>
                </span>
              </div>
              
              {/* Background accent */}
              <div className={cn("absolute -bottom-12 -right-12 w-32 h-32 blur-3xl opacity-10 rounded-full", styles.bg)} />
            </motion.div>
          );
        })}
      </motion.div>

      <AnimatePresence>
        {selectedItem && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              layoutId={selectedItem.itemId}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-lg rounded-[3rem] border-8 border-slate-100 shadow-2xl overflow-hidden"
            >
              <div className="bg-indigo-600 p-10 text-white relative">
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-8 right-8 w-10 h-10 flex items-center justify-center bg-white/20 hover:bg-white/40 rounded-full transition-all text-xl font-bold z-10"
                >
                  ×
                </button>
                <div className="w-20 h-20 bg-white/20 rounded-[2rem] flex items-center justify-center text-5xl mb-6 shadow-inner relative z-10">
                  {selectedItem.icon || '🎁'}
                </div>
                <h3 className="text-4xl font-black font-rounded tracking-tight uppercase relative z-10">{selectedItem.name}</h3>
                <div className="flex gap-3 mt-4 relative z-10">
                  <span className={cn("text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border-2", getRarityStyles(selectedItem.rarity).badge)}>
                    {selectedItem.rarity}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-widest bg-indigo-700/50 px-4 py-1.5 rounded-full text-indigo-100">
                    OWNED: {currentOwned}
                  </span>
                </div>
                {/* Background accent */}
                <div className={cn("absolute inset-0 opacity-20 blur-3xl", getRarityStyles(selectedItem.rarity).bg)} />
              </div>

              <div className="p-10 space-y-8">
                <div className="flex bg-slate-100 p-2 rounded-[1.5rem] border-2 border-slate-200">
                  <button 
                    onClick={() => setTradingMode('buy')}
                    className={cn(
                      "flex-1 py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2",
                      tradingMode === 'buy' ? "bg-white shadow-md text-indigo-600" : "text-slate-500"
                    )}
                  >
                    <ShoppingCart size={18} strokeWidth={3} /> Protocol: Buy
                  </button>
                  <button 
                    onClick={() => setTradingMode('sell')}
                    className={cn(
                      "flex-1 py-4 rounded-xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2",
                      tradingMode === 'sell' ? "bg-white shadow-md text-rose-500" : "text-slate-500"
                    )}
                  >
                    <ShoppingBag size={18} strokeWidth={3} /> Protocol: Sell
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Transaction Quantity</span>
                  <div className="flex items-center gap-6 bg-slate-50 p-2 rounded-2xl border-2 border-slate-100">
                    <button 
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="w-12 h-12 flex items-center justify-center bg-white border-2 border-slate-200 rounded-xl text-slate-600 hover:border-indigo-400 active:translate-y-0.5 transition-all"
                    >
                      <Minus size={20} strokeWidth={3} />
                    </button>
                    <span className="w-10 text-center font-black text-3xl tabular-nums">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(q => q + 1)}
                      className="w-12 h-12 flex items-center justify-center bg-white border-2 border-slate-200 rounded-xl text-slate-600 hover:border-indigo-400 active:translate-y-0.5 transition-all"
                    >
                      <Plus size={20} strokeWidth={3} />
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-end py-6 border-y-4 border-slate-50">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Estimated Total Valuation</span>
                  <span className={cn("text-4xl font-black tabular-nums leading-none", tradingMode === 'buy' ? "text-indigo-600" : "text-rose-600")}>
                    {(selectedItem.currentPrice * quantity * (tradingMode === 'sell' ? 0.9 : 1)).toLocaleString()} <span className="text-sm">C</span>
                  </span>
                </div>

                {message && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={cn(
                      "p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-center border-2",
                      message.type === 'success' ? "bg-emerald-50 border-emerald-200 text-emerald-600" : "bg-rose-50 border-rose-200 text-rose-600"
                    )}
                  >
                    {message.text}
                  </motion.div>
                )}

                <button 
                  disabled={isProcessing}
                  onClick={handleAction}
                  className={cn(
                    "w-full py-5 rounded-[2rem] font-black text-xl uppercase tracking-[0.2em] transition-all disabled:opacity-50 active:translate-y-1 active:shadow-none shadow-[0px_6px_0px_0px_rgba(0,0,0,0.2)]",
                    tradingMode === 'buy' ? "bg-indigo-500 text-white shadow-indigo-900/40" : "bg-rose-500 text-white shadow-rose-900/40"
                  )}
                >
                  {isProcessing ? 'SYNCHRONIZING...' : tradingMode === 'buy' ? 'CONFIRM PURCHASE' : 'CONFIRM SALE'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
