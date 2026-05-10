import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGame } from '../context/GameContext';
import { ShoppingCart, ArrowLeftRight, Award, ShieldCheck, Play, ArrowRight, X } from 'lucide-react';
import { cn } from '../lib/utils';

const steps = [
  {
    title: "Market Access",
    desc: "Acquire hardware and raw materials from the Global Market. Prices fluctuate based on world events.",
    icon: <ShoppingCart size={32} />,
    color: "bg-emerald-500",
    illustration: "📈"
  },
  {
    title: "Node Exchange",
    desc: "Trade assets directly with other nodes. Propose swaps of coins and items to optimize your inventory.",
    icon: <ArrowLeftRight size={32} />,
    color: "bg-indigo-500",
    illustration: "🤝"
  },
  {
    title: "Protocol Medals",
    desc: "Complete objectives to earn exclusive medals and coin bonuses. Level up your node status.",
    icon: <Award size={32} />,
    color: "bg-purple-500",
    illustration: "🏅"
  }
];

export const Onboarding: React.FC = () => {
  const { currentUser, updateUser } = useGame();
  const [currentStep, setCurrentStep] = useState(0);

  if (!currentUser || currentUser.hasSeenTutorial) return null;

  const handleComplete = async () => {
    await updateUser({ hasSeenTutorial: true });
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      handleComplete();
    }
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-slate-900/90 backdrop-blur-xl z-[100] flex items-center justify-center p-4"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden flex flex-col relative"
        >
          {/* Progress Bar */}
          <div className="absolute top-0 left-0 w-full h-1.5 flex gap-1 px-8 pt-8">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex-1 h-full rounded-full transition-all duration-500",
                  i <= currentStep ? "bg-slate-900" : "bg-slate-100"
                )}
              />
            ))}
          </div>

          <div className="p-10 pt-16 flex flex-col items-center text-center space-y-8">
            <motion.div 
              key={currentStep}
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              className={cn(
                "w-24 h-24 rounded-3xl flex items-center justify-center text-white shadow-2xl",
                steps[currentStep].color
              )}
            >
              {steps[currentStep].icon}
            </motion.div>

            <div className="space-y-3">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                Instruction {currentStep + 1} of {steps.length}
              </span>
              <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">
                {steps[currentStep].title}
              </h2>
              <p className="text-slate-500 font-bold leading-relaxed max-w-sm mx-auto">
                {steps[currentStep].desc}
              </p>
            </div>

            <div className="text-6xl py-4">
              {steps[currentStep].illustration}
            </div>

            <div className="flex w-full gap-4 pt-4">
              {currentStep > 0 && (
                <button 
                  onClick={() => setCurrentStep(s => s - 1)}
                  className="flex-1 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-400 bg-slate-50 hover:bg-slate-100 transition-all"
                >
                  Back
                </button>
              )}
              <button 
                onClick={nextStep}
                className="flex-1 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest text-white bg-slate-900 shadow-xl shadow-slate-200 transition-all flex items-center justify-center gap-2 group"
              >
                {currentStep === steps.length - 1 ? "Start Exchange" : "Continue"}
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          <div className="bg-slate-50 p-6 flex items-center justify-center gap-2 border-t-2 border-slate-100">
            <ShieldCheck size={16} className="text-emerald-500" />
            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
              Neo-Exchange Encryption Protocol Active
            </span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
