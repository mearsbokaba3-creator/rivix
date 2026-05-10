import { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { Layout } from './components/Layout';
import { Home } from './components/Home';
import { Market } from './components/Market';
import { TradeRoom } from './components/TradeRoom';
import { Inventory } from './components/Inventory';
import { Profile } from './components/Profile';
import { WorldNews } from './components/WorldNews';
import { Onboarding } from './components/Onboarding';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Users } from 'lucide-react';

type Screen = 'home' | 'market' | 'trade' | 'inventory' | 'profile' | 'news';

function GameContent() {
  const { currentUser, loading, signIn } = useGame();
  const [screen, setScreen] = useState<Screen>('home');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-sky-50">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#EEF2FF] p-6 text-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-white rounded-[3rem] p-12 shadow-2xl border-8 border-slate-100 neo-shadow"
        >
          <div className="w-24 h-24 bg-indigo-500 rounded-[2rem] flex items-center justify-center text-5xl mb-8 mx-auto shadow-[6px_6px_0px_0px_#312E81]">
            🌍
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-4 font-rounded uppercase tracking-tight">Kid Market <span className="text-indigo-600 block">World Engine</span></h1>
          <p className="text-slate-500 mb-10 font-bold uppercase tracking-widest text-[10px] leading-relaxed">
            The ultimate economic simulation interface for the next generation of digital traders.
          </p>
          <button 
            onClick={signIn}
            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-black py-6 rounded-[2rem] shadow-[0px_6px_0px_0px_#312E81] active:translate-y-1 active:shadow-none transition-all uppercase tracking-[0.2em] text-lg"
          >
            Enter Simulation
          </button>
          
          <div className="mt-8 pt-8 border-t-2 border-slate-50 flex items-center justify-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span className="flex items-center gap-1"><Shield size={12} strokeWidth={3} /> Verified Security</span>
            <span className="flex items-center gap-1"><Users size={12} strokeWidth={3} /> Community Hub</span>
          </div>
        </motion.div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (screen) {
      case 'home': return <Home onNavigate={setScreen} />;
      case 'market': return <Market />;
      case 'trade': return <TradeRoom />;
      case 'inventory': return <Inventory />;
      case 'profile': return <Profile />;
      case 'news': return <WorldNews />;
      default: return <Home onNavigate={setScreen} />;
    }
  };

  return (
    <Layout currentScreen={screen} onNavigate={setScreen}>
      <Onboarding />
      <AnimatePresence mode="wait">
        <motion.div
          key={screen}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="h-full"
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}

export default function App() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  );
}
