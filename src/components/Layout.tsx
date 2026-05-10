import React from 'react';
import { useGame } from '../context/GameContext';
import { Home, Store, ArrowLeftRight, Package, User, Newspaper, LogOut } from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import { motion } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  currentScreen: string;
  onNavigate: (screen: any) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentScreen, onNavigate }) => {
  const { currentUser, signOut } = useGame();

  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'market', icon: Store, label: 'Market' },
    { id: 'trade', icon: ArrowLeftRight, label: 'Trade' },
    { id: 'inventory', icon: Package, label: 'Inventory' },
    { id: 'news', icon: Newspaper, label: 'News' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="flex h-screen bg-[#EEF2FF] overflow-hidden font-sans flex-col">
      {/* Top Header */}
      <header className="h-20 bg-white border-b-4 border-slate-200 flex items-center justify-between px-8 shrink-0 z-20">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-[4px_4px_0px_0px_#312E81]">KM</div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-slate-900 leading-none">KID MARKET <span className="text-indigo-600">WORLD ENGINE</span></h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Simulation ID: #882-Delta</p>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-3 bg-amber-50 px-4 py-2 rounded-full border-2 border-amber-200">
            <div className="w-6 h-6 bg-amber-400 rounded-full border-2 border-amber-600"></div>
            <span className="font-black text-amber-700 text-sm">{currentUser?.coins.toLocaleString()} COINS</span>
          </div>
          
          <div className="flex items-center gap-3 pl-4 border-l-2 border-slate-100">
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{currentUser?.name.toUpperCase()}</p>
              <p className="text-sm font-black uppercase">LEVEL {currentUser?.level}</p>
            </div>
            <div className="w-12 h-12 bg-pink-300 rounded-full border-2 border-white shadow-md flex items-center justify-center text-2xl">
              {currentUser?.avatar}
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 bg-white border-r-4 border-slate-200 p-6">
          <nav className="flex-1 space-y-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-black uppercase tracking-wider text-xs transition-all relative",
                  currentScreen === item.id 
                    ? "text-white" 
                    : "text-slate-500 hover:bg-slate-50 border-2 border-transparent hover:border-slate-100"
                )}
              >
                {currentScreen === item.id && (
                  <motion.div 
                    layoutId="activeNav"
                    className="absolute inset-0 bg-indigo-600 rounded-xl shadow-[4px_4px_0px_0px_#312E81] z-0"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  <item.icon size={18} strokeWidth={3} />
                  {item.label}
                </span>
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-6 border-t-2 border-slate-100">
            <button 
              onClick={signOut}
              className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 font-bold uppercase tracking-wider text-[10px] hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
            >
              <LogOut size={16} />
              Sign Out Hub
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#EEF2FF]">
          {/* Screen Scroll Area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="max-w-7xl mx-auto p-6 md:p-10">
              {children}
            </div>
          </div>

          {/* Mobile Bottom Nav */}
          <nav className="lg:hidden bg-white border-t-4 border-slate-200 px-4 py-3 flex items-center justify-around shrink-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "flex flex-col items-center gap-1 p-2 rounded-lg transition-all",
                  currentScreen === item.id ? "text-indigo-600 scale-110" : "text-slate-400"
                )}
              >
                <item.icon size={20} strokeWidth={currentScreen === item.id ? 3 : 2} />
                <span className="text-[8px] font-black uppercase tracking-widest">{item.label}</span>
              </button>
            ))}
          </nav>
        </main>
      </div>

      {/* Global Interaction Footer */}
      <footer className="hidden md:flex h-10 bg-slate-900 items-center px-8 shrink-0">
        <div className="flex gap-8 text-[9px] font-black text-slate-500 uppercase tracking-widest w-full">
          <div className="flex items-center gap-2">
            <span className="text-green-400 w-1.5 h-1.5 rounded-full animate-pulse bg-green-400 block" /> 124 Players Online
          </div>
          <div className="flex items-center gap-2">
            <span className="text-blue-400 w-1.5 h-1.5 rounded-full bg-blue-400 block" /> 1,202 Trades Completed Today
          </div>
          <div className="ml-auto uppercase tracking-[0.2em]">
            Kid Market World Engine v1.0.4
          </div>
        </div>
      </footer>
    </div>
  );
};
