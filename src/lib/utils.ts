import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace('$', '🪙');
}

export function getRarityStyles(rarity: string) {
  switch (rarity) {
    case 'Common': 
      return {
        bg: 'bg-slate-50',
        text: 'text-slate-500',
        border: 'border-slate-200',
        badge: 'bg-slate-100 text-slate-600 border-slate-200',
        glow: 'shadow-none'
      };
    case 'Uncommon': 
      return {
        bg: 'bg-emerald-50/30',
        text: 'text-emerald-600',
        border: 'border-emerald-200',
        badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        glow: 'shadow-[0_0_15px_-5px_rgba(16,185,129,0.3)]'
      };
    case 'Rare': 
      return {
        bg: 'bg-indigo-50/30',
        text: 'text-indigo-600',
        border: 'border-indigo-200',
        badge: 'bg-indigo-100 text-indigo-700 border-indigo-200',
        glow: 'shadow-[0_0_20px_-5px_rgba(79,70,229,0.4)]'
      };
    case 'Epic': 
      return {
        bg: 'bg-purple-50/30',
        text: 'text-purple-600',
        border: 'border-purple-200',
        badge: 'bg-purple-100 text-purple-700 border-purple-200',
        glow: 'shadow-[0_0_25px_-5px_rgba(147,51,234,0.5)]'
      };
    case 'Legendary': 
      return {
        bg: 'bg-amber-50/30',
        text: 'text-amber-600',
        border: 'border-amber-400',
        badge: 'bg-amber-100 text-amber-700 border-amber-400',
        glow: 'shadow-[0_0_30px_-5px_rgba(245,158,11,0.6)] animate-pulse-slow'
      };
    default: 
      return {
        bg: 'bg-slate-50',
        text: 'text-slate-500',
        border: 'border-slate-100',
        badge: 'bg-slate-100 text-slate-500 border-slate-100',
        glow: 'shadow-none'
      };
  }
}
