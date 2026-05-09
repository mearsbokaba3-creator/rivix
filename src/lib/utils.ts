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

export function getRarityColor(rarity: string) {
  switch (rarity) {
    case 'Common': return 'text-slate-500 bg-slate-100';
    case 'Uncommon': return 'text-green-600 bg-green-50';
    case 'Rare': return 'text-blue-600 bg-blue-50';
    case 'Epic': return 'text-purple-600 bg-purple-50';
    case 'Legendary': return 'text-amber-600 bg-amber-50';
    default: return 'text-slate-500 bg-slate-100';
  }
}
