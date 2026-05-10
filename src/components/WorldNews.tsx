import React from 'react';
import { useGame } from '../context/GameContext';
import { Newspaper, Zap, TrendingUp, Sparkles, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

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

export const WorldNews: React.FC = () => {
  const { recentEvents, worldState } = useGame();

  return (
    <div className="space-y-12 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tight font-rounded">Simulation Log</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Real-time Market Narrative Processing</p>
        </div>
        <div className="bg-white border-4 border-slate-200 px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-widest text-indigo-500 neo-shadow-sm flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" /> Live Engine Feed
        </div>
      </header>

      {/* Hero Insight */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 12 }}
        className="bg-slate-900 border-4 border-slate-800 rounded-[3rem] p-10 shadow-[8px_8px_0px_0px_#1E1B4B] relative overflow-hidden"
      >
        <div className="relative z-10 space-y-8">
          <div className="flex items-center gap-3 px-4 py-2 bg-indigo-500 text-white rounded-xl w-fit text-[10px] font-black uppercase tracking-widest shadow-[0px_3px_0px_0px_#312E81]">
            <Sparkles size={14} strokeWidth={3} /> Critical Narrative Update
          </div>
          <div className="space-y-3">
            <h3 className="text-4xl font-black text-white leading-tight uppercase tracking-tight">
              Econometric Models Signal Global "{worldState?.worldMood}" State Shift!
            </h3>
            <p className="text-indigo-200/70 font-black tracking-widest uppercase text-xs leading-relaxed max-w-2xl">
              "Systemic prosperity detected. User interactions are driving significant asset valuation fluctuations across the regional distribution nodes."
            </p>
          </div>
          <div className="flex items-center gap-6 pt-4 border-t-2 border-slate-800 border-dashed">
            <div className="flex -space-x-3">
              <div className="w-12 h-12 rounded-2xl border-4 border-slate-900 bg-slate-800 flex items-center justify-center text-2xl shadow-lg">🤖</div>
              <div className="w-12 h-12 rounded-2xl border-4 border-slate-900 bg-slate-800 flex items-center justify-center text-2xl shadow-lg">🧠</div>
            </div>
            <div>
              <p className="text-[10px] font-black text-indigo-400 tracking-[0.2em] uppercase">Processing Core</p>
              <p className="text-sm font-black text-slate-400 uppercase tracking-tight">Sentience Engine v3.11</p>
            </div>
          </div>
        </div>
        <div className="absolute -top-12 -right-12 text-slate-800 opacity-20 rotate-12 pointer-events-none">
          <Newspaper size={320} />
        </div>
      </motion.div>

      {/* Event Timeline */}
      <div className="space-y-8">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2 flex items-center gap-4">
          <div className="h-px bg-slate-200 flex-1" />
          Event Horizon Timeline
          <div className="h-px bg-slate-200 flex-1" />
        </h4>
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-8 relative"
        >
          {/* Timeline Line */}
          <div className="absolute left-[2.25rem] top-0 bottom-0 w-1 bg-slate-100 rounded-full" />
          
          {recentEvents.map((event) => (
            <motion.div 
              variants={itemVariants}
              whileHover={{ x: 5 }}
              key={event.eventId}
              className="flex gap-8 group relative"
            >
              <div className="relative z-10">
                <div className={cn(
                  "w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-2xl shadow-md border-4",
                  event.type === 'boom' ? "bg-emerald-50 border-emerald-500 text-emerald-600 neo-shadow-emerald" :
                  event.type === 'shortage' ? "bg-rose-50 border-rose-500 text-rose-600 neo-shadow-rose" :
                  event.type === 'festival' ? "bg-amber-50 border-amber-500 text-amber-600 neo-shadow-amber" :
                  "bg-indigo-50 border-indigo-500 text-indigo-600 neo-shadow-indigo"
                )}>
                  {event.type === 'boom' && <TrendingUp size={24} strokeWidth={3} />}
                  {event.type === 'shortage' && <Zap size={24} strokeWidth={3} />}
                  {event.type === 'festival' && <Sparkles size={24} strokeWidth={3} />}
                  {event.type === 'discovery' && <MessageSquare size={24} strokeWidth={3} />}
                </div>
              </div>
              <div className="bg-white p-8 rounded-[2.5rem] border-4 border-slate-100 neo-shadow flex-1 space-y-4 hover:border-indigo-400 transition-all cursor-crosshair">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h5 className="font-black text-slate-900 text-xl uppercase tracking-tight">{event.title}</h5>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </div>
                  </div>
                  <div className={cn("px-4 py-1.5 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest", 
                    event.type === 'boom' ? "bg-emerald-50 border-emerald-100 text-emerald-600" :
                    event.type === 'shortage' ? "bg-rose-50 border-rose-100 text-rose-600" :
                    event.type === 'festival' ? "bg-amber-50 border-amber-100 text-amber-600" :
                    "bg-indigo-50 border-indigo-100 text-indigo-600"
                  )}>
                    {event.type}
                  </div>
                </div>
                <p className="text-sm text-slate-500 font-bold leading-relaxed">
                  {event.description}
                </p>
                <div className="pt-4 flex flex-wrap gap-3 border-t-2 border-slate-50">
                  {event.affectedItems.map(item => (
                    <div key={item} className="text-[9px] font-black uppercase text-slate-400 bg-slate-50 border-2 border-slate-100 px-3 py-1 rounded-lg tracking-widest">
                      #{item}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};
