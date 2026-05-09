import React from 'react';
import { useGame } from '../context/GameContext';
import { Package, Search, Filter, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { cn, formatCurrency, getRarityColor } from '../lib/utils';
import { INITIAL_ITEMS } from '../constants';

export const Inventory: React.FC = () => {
  const { currentUser, market } = useGame();

  const inventorySummary = currentUser?.inventory.map(invItem => {
    const marketItem = market.find(m => m.itemId === invItem.itemId);
    return {
      ...invItem,
      details: marketItem || INITIAL_ITEMS.find(i => i.itemId === invItem.itemId)
    };
  }) || [];

  if (inventorySummary.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center space-y-8 bg-white rounded-[3rem] border-8 border-slate-100 neo-shadow">
        <div className="w-24 h-24 bg-slate-100 rounded-[2rem] text-slate-300 flex items-center justify-center border-4 border-dashed border-slate-200">
          <Package size={48} strokeWidth={3} />
        </div>
        <div className="space-y-2">
          <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Vault Empty</h3>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Acquire assets from the marketplace to start trading.</p>
        </div>
      </div>
    );
  }

  const totalValue = inventorySummary.reduce((acc, curr) => acc + (curr.details?.currentPrice || 0) * curr.quantity, 0);

  return (
    <div className="space-y-10 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Stockpile Protocol</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">Personal Asset Distribution Managed</p>
        </div>
        <div className="bg-white px-8 py-4 rounded-[2rem] border-4 border-slate-200 neo-shadow flex items-center gap-6">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-500 border-2 border-indigo-100 shadow-inner">
            <Package size={28} strokeWidth={3} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none mb-2">Inventory Net worth</p>
            <p className="text-3xl font-black text-slate-900 tabular-nums leading-none">
              {totalValue.toLocaleString()} <span className="text-sm font-bold text-slate-400">C</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {inventorySummary.map((item) => (
          <motion.div
            layoutId={item.itemId}
            key={item.itemId}
            className="bg-white p-6 rounded-[2.5rem] border-4 border-slate-100 neo-shadow flex flex-col gap-4 relative group hover:border-indigo-400 transition-all cursor-pointer overflow-hidden"
          >
            <div className="bg-slate-50 w-full aspect-square rounded-[1.5rem] border-2 border-slate-100 flex items-center justify-center text-5xl group-hover:bg-indigo-50 transition-colors shadow-inner relative">
              🎁
              <div className="absolute top-2 right-2 bg-slate-900 text-white text-[10px] font-black px-2 py-1 rounded-lg z-10 shadow-md">
                x{item.quantity}
              </div>
            </div>

            <div className="overflow-hidden">
              <h4 className="font-black text-slate-900 text-sm uppercase tracking-tight truncate">{item.details?.name}</h4>
              <div className={cn("inline-block text-[8px] font-black uppercase px-2 py-0.5 rounded-full border-2 mt-1", getRarityColor(item.details?.rarity || 'Common'))}>
                {item.details?.rarity}
              </div>
            </div>

            <div className="mt-auto pt-4 border-t-2 border-slate-50 space-y-1">
              <div className="flex justify-between items-center">
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Global Value</span>
                <span className="text-xs font-black text-emerald-600 tabular-nums">
                  {item.details?.currentPrice.toLocaleString()}C
                </span>
              </div>
            </div>
          </motion.div>
        ))}
        
        {/* Fill Empty Grid Slots */}
        {Array.from({ length: Math.max(0, 12 - inventorySummary.length) }).map((_, i) => (
          <div key={i} className="aspect-square bg-slate-50/50 rounded-[2.5rem] border-4 border-dashed border-slate-200 flex items-center justify-center text-slate-300">
            <Plus size={32} strokeWidth={4} />
          </div>
        ))}
      </div>
    </div>
  );
};
