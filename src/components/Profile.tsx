import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { ACHIEVEMENTS, AVATARS } from '../constants';
import { User, LogOut, Award, Edit2, Shield, Heart, ShieldCheck, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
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

export const Profile: React.FC = () => {
  const { currentUser, updateUser, signOut } = useGame();
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(currentUser?.name || '');
  const [avatarInput, setAvatarInput] = useState(currentUser?.avatar || '🦊');

  const handleUpdate = async () => {
    await updateUser({ name: nameInput, avatar: avatarInput });
    setIsEditing(false);
  };

  return (
    <div className="space-y-10 pb-12">
      <motion.header 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 bg-white p-10 rounded-[3rem] border-8 border-slate-100 neo-shadow"
      >
        <div className="flex items-center gap-8">
          <div className="relative group">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="w-28 h-28 rounded-[2.5rem] bg-indigo-500 flex items-center justify-center text-6xl shadow-[6px_6px_0px_0px_#312E81] border-4 border-white"
            >
              {currentUser?.avatar}
            </motion.div>
            {isEditing && (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -bottom-2 -right-2 bg-white p-3 rounded-2xl shadow-lg border-4 border-slate-100 cursor-pointer hover:scale-110 transition-transform"
              >
                <Edit2 size={20} className="text-indigo-500" strokeWidth={3} />
              </motion.div>
            )}
          </div>
          <div>
            <h2 className="text-4xl font-black text-slate-900 font-rounded tracking-tight uppercase leading-none">
              {currentUser?.name}
            </h2>
            <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] mt-2">Active Explorer Pulse Logged</p>
            <div className="mt-4 flex gap-3">
              <span className="bg-amber-100 border-2 border-amber-200 text-amber-700 text-[10px] font-black uppercase px-4 py-1.5 rounded-full">Level {currentUser?.level} Pilot</span>
              <span className="bg-emerald-100 border-2 border-emerald-200 text-emerald-700 text-[10px] font-black uppercase px-4 py-1.5 rounded-full">Elite Status</span>
            </div>
          </div>
        </div>
        <div className="shrink-0 w-full md:w-auto">
          {!isEditing ? (
            <button 
              onClick={() => setIsEditing(true)}
              className="w-full neo-button-indigo px-8 py-4 !rounded-2xl"
            >
              Modify Protocol
            </button>
          ) : (
            <div className="flex gap-4">
              <button 
                onClick={() => setIsEditing(false)}
                className="px-6 py-4 rounded-2xl font-black text-slate-400 hover:text-slate-600 transition-all text-xs uppercase tracking-widest"
              >
                Abort
              </button>
              <button 
                onClick={handleUpdate}
                className="bg-emerald-500 text-white font-black px-8 py-4 rounded-2xl shadow-[0px_4px_0px_0px_#065F46] hover:bg-emerald-600 transition-all active:translate-y-1 active:shadow-none uppercase tracking-widest text-xs"
              >
                Synchronize
              </button>
            </div>
          )}
        </div>
      </motion.header>

      <AnimatePresence>
        {isEditing && (
          <motion.section
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-[3rem] p-10 border-4 border-slate-200 neo-shadow space-y-10"
          >
            <div className="space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Update Protocol Callsign</h3>
              <input 
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full max-w-sm px-8 py-4 bg-slate-50 border-4 border-slate-100 rounded-[1.5rem] font-black text-xl text-slate-900 focus:border-indigo-400 focus:outline-none uppercase"
              />
            </div>
            <div className="space-y-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Select Interface Avatar</h3>
              <div className="flex flex-wrap gap-4">
                {AVATARS.map((avatar) => (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    key={avatar}
                    onClick={() => setAvatarInput(avatar)}
                    className={cn(
                      "w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-3xl transition-all active:scale-90 border-4",
                      avatar === avatarInput 
                        ? "bg-indigo-50 border-indigo-500 shadow-inner" 
                        : "bg-white border-slate-100 hover:border-slate-200"
                    )}
                  >
                    {avatar}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Achievements */}
        <motion.section 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="bg-white rounded-[3rem] p-10 border-4 border-slate-200 neo-shadow space-y-8"
        >
          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
            <div className="p-2 bg-amber-100 rounded-xl text-amber-500 border-2 border-amber-200">
              <Award size={24} strokeWidth={3} />
            </div> 
            Protocol Medals
          </h3>
          <div className="space-y-4">
            {ACHIEVEMENTS.map((ach) => {
              const isUnlocked = currentUser?.achievements?.some(a => a.achievementId === ach.id);
              return (
                <motion.div 
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  key={ach.id} 
                  className={cn(
                    "flex items-center gap-6 p-6 rounded-[2rem] border-4 transition-all", 
                    isUnlocked ? "bg-emerald-50 border-emerald-100 opacity-100" : "bg-slate-50 border-slate-100 opacity-40 shadow-inner"
                  )}
                >
                  <div className="text-3xl grayscale-[0.5] group-hover:grayscale-0 transition-all">{ach.icon}</div>
                  <div className="flex-1">
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{ach.title}</h4>
                    <p className="text-[10px] font-bold text-slate-400 mt-1">{ach.description}</p>
                    <div className="mt-2 text-[8px] font-black uppercase text-indigo-500 tracking-wider">
                       Goal: {ach.criteria}
                    </div>
                  </div>
                  {isUnlocked && <ShieldCheck size={20} className="text-emerald-500" strokeWidth={3} />}
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* Security & Account */}
        <section className="bg-slate-900 text-white rounded-[3rem] p-10 neo-shadow space-y-10 flex flex-col border-4 border-slate-800">
          <h3 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
            <div className="p-2 bg-slate-800 rounded-xl text-indigo-400 border-2 border-slate-700">
              <Shield size={24} strokeWidth={3} />
            </div> 
            Core Terminal
          </h3>
          <div className="space-y-6 flex-1">
            <div className="p-6 bg-slate-800 rounded-[2rem] flex items-center gap-4 border-2 border-slate-700 shadow-inner">
               <div className="w-12 h-12 bg-slate-700 rounded-2xl flex items-center justify-center text-2xl">📧</div>
               <div>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">Authorized ID</p>
                  <p className="text-sm font-black truncate max-w-[200px] text-indigo-100">{currentUser?.userId}</p>
               </div>
            </div>
            <div className="p-8 bg-indigo-950/50 rounded-[2rem] border-2 border-indigo-500/30 flex items-center gap-6">
               <Heart className="text-rose-500 fill-rose-500" size={32} />
               <p className="text-xs font-bold text-indigo-200 leading-relaxed uppercase tracking-widest">
                 System integrity verified. You are connected to the official simulation sandbox.
               </p>
            </div>
          </div>
          <div className="space-y-4">
            <button 
              onClick={() => updateUser({ hasSeenTutorial: false })}
              className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] transition-all border-4 border-indigo-500 text-xs shadow-lg shadow-indigo-500/20"
            >
              <HelpCircle size={20} strokeWidth={3} />
              Replay Protocol Induction
            </button>
            <button 
              onClick={signOut}
              className="w-full flex items-center justify-center gap-3 px-8 py-5 bg-slate-800 hover:bg-rose-600 text-slate-500 hover:text-white rounded-[2rem] font-black uppercase tracking-[0.2em] transition-all border-4 border-slate-700 text-xs"
            >
              <LogOut size={20} strokeWidth={3} />
              Halt Simulation
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
