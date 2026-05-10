import React from 'react';
import { useGame } from '../context/GameContext';
import { motion } from 'motion/react';
import { TrendingUp, ArrowRight, Star, ShieldCheck } from 'lucide-react';
import { cn, formatCurrency, getRarityStyles } from '../lib/utils';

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
  hidden: { opacity: 0, x: -20 },
  show: { opacity: 1, x: 0 }
};

export const Home: React.FC<{ onNavigate: (s: any) => void }> = ({ onNavigate }) => {
  const { currentUser, worldState, market, recentEvents } = useGame();

  const topItems = [...market]
    .sort((a, b) => b.currentPrice - a.currentPrice)
    .slice(0, 4);

  return (
    <div className="space-y-8 pb-12">
      {/* World Status Banner */}
      <motion.section 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-indigo-600 rounded-[2.5rem] p-8 text-white relative overflow-hidden neo-shadow-indigo border-4 border-indigo-900"
      >
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-indigo-200 font-black uppercase tracking-[0.2em] text-[10px]">
              <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse" />
              World Protocol Active
            </div>
            <h2 className="text-3xl md:text-5xl font-black font-rounded leading-none">
              {worldState?.worldMood.toUpperCase() || 'MARKET DYNAMICS SHIFTING'}
            </h2>
            <p className="text-indigo-100 font-bold max-w-xl text-sm leading-relaxed opacity-90">
              {recentEvents[0]?.description || 'The simulation is running within optimal parameters. Item values are fluctuating based on global demand.'}
            </p>
          </div>
          <button 
            onClick={() => onNavigate('market')}
            className="bg-white text-indigo-600 font-black px-8 py-4 rounded-2xl flex items-center gap-2 hover:bg-slate-50 transition-all shadow-[0px_4px_0px_0px_#E2E8F0] active:translate-y-1 active:shadow-none uppercase tracking-widest text-sm"
          >
            Open Market <ArrowRight size={20} strokeWidth={3} />
          </button>
        </div>
      </motion.section>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-12 gap-8"
      >
        {/* Left Stats Section */}
        <div className="md:col-span-4 flex flex-col gap-6">
          <div className="bg-white rounded-[2rem] p-6 border-4 border-slate-200 neo-shadow flex-1">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
              <Star className="text-amber-400 fill-amber-400" size={16} />
              Explorer Stats
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Inventory', value: currentUser?.inventory.reduce((acc, curr) => acc + curr.quantity, 0), suffix: 'Items' },
                { label: 'Net Worth', value: currentUser?.coins.toLocaleString(), suffix: 'Coins', color: 'text-emerald-600' },
                { label: 'World XP', value: '4,200', suffix: 'Pts' }
              ].map((stat, i) => (
                <motion.div variants={itemVariants} key={i} className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-100 shadow-inner">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                  <p className={cn("text-2xl font-black tabular-nums leading-none", stat.color || "text-slate-900")}>
                    {stat.value} <span className="text-xs font-bold text-slate-400 tracking-normal">{stat.suffix}</span>
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
          
          <motion.div variants={itemVariants} className="bg-amber-50 rounded-3xl p-6 border-4 border-amber-200">
            <h3 className="text-xs font-black text-amber-600 uppercase tracking-widest mb-2">💡 Market Pro-Tip</h3>
            <p className="text-xs font-bold text-amber-900 leading-relaxed">
              Buy low and sell high! Prices drop when supply is high. Keep an eye on the news feed for upcoming Booms!
            </p>
          </motion.div>
        </div>

        {/* Market Highs Section */}
        <motion.div variants={itemVariants} className="md:col-span-8 bg-white rounded-[2.5rem] p-8 border-4 border-slate-200 neo-shadow">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-3 uppercase tracking-tight">
              <div className="p-2 bg-rose-100 rounded-xl text-rose-500">
                <TrendingUp size={20} strokeWidth={3} />
              </div>
              Market Anomalies
            </h3>
            <button onClick={() => onNavigate('market')} className="text-[10px] font-black text-indigo-500 hover:scale-110 transition-transform uppercase tracking-widest bg-indigo-50 px-4 py-2 rounded-full border-2 border-indigo-100">
              Enter Marketplace
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {topItems.map((item) => {
              const styles = getRarityStyles(item.rarity);
              return (
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  key={item.itemId} 
                  className={cn(
                    "p-5 bg-slate-50 rounded-[2rem] border-2 flex items-center justify-between group cursor-pointer transition-all shadow-sm hover:shadow-md overflow-hidden relative",
                    styles.border
                  )}
                >
                  <div className="flex items-center gap-4 relative z-10">
                    <div className={cn("w-14 h-14 rounded-2xl border-2 flex items-center justify-center text-3xl transition-colors shadow-inner overflow-hidden", styles.bg, styles.border)}>
                      <div className="absolute inset-0 opacity-10 blur-lg bg-current" />
                      <span className="relative z-10">{item.icon || '🎁'}</span>
                    </div>
                    <div>
                      <span className="text-sm font-black text-slate-900 block">{item.name}</span>
                      <span className={cn("text-[8px] font-black uppercase px-2 py-0.5 rounded-md inline-block mt-1", styles.badge)}>
                        {item.rarity}
                      </span>
                    </div>
                  </div>
                  <div className="text-right relative z-10">
                    <span className="text-lg font-black text-emerald-600 tabular-nums block">
                      {item.currentPrice.toLocaleString()}C
                    </span>
                    <span className="text-[10px] font-black text-slate-400 uppercase">Valuation</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
