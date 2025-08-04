import { type LucideIcon, Coffee, Wheat, Leaf, Calendar, Bean, Cloud, Citrus, Beef, Component, Palmtree as Palm } from 'lucide-react';
import agroGoods from '@/data/agro-goods.json';
import schedule from '@/data/schedule.json';

export const ICONS: Record<string, LucideIcon> = {
  Coffee: Coffee,
  Wheat: Wheat,
  Leaf: Leaf,
  Calendar: Calendar,
  Bean: Bean,
  Cloud: Cloud,
  Citrus: Citrus,
  Beef: Beef,
  Component: Component,
  Palm: Palm
};

export interface PriceData {
  date: string;
  price: number;
}

export interface AgroGood {
  id: string;
  name: string;
  icon: keyof typeof ICONS;
  currentPrice: number;
  lastPrice: number;
  priceHistory: PriceData[];
  description: string;
}

export interface ScheduleItem {
  id: string;
  date: string;
  task: string;
  category: 'Planting' | 'Maintenance' | 'Harvest' | 'Planning';
  cropId: string;
  icon: keyof typeof ICONS;
  productsUsed?: string;
  workDays?: number;
}

// Dummy translation function for server-side fetching
const t = {
    goods: {
        cocoa: 'Cocoa',
        coffee: 'Coffee',
        maize: 'Maize (Corn)',
    },
    descriptions: {
        cocoa: 'A key ingredient for chocolate...',
        coffee: 'One of the world\'s most popular beverages...',
        maize: 'A staple food crop...',
    }
}

export const getAgroGoods = (): AgroGood[] => {
  return agroGoods.map(good => {
    const typedGood: AgroGood = {
      ...good,
      icon: good.icon as keyof typeof ICONS,
      // Temporarily map name and description until full i18n is implemented on the "backend"
      name: t.goods[good.id as keyof typeof t.goods] || good.name,
      description: t.descriptions[good.id as keyof typeof t.descriptions] || good.description,
    };
    return typedGood;
  });
};

export const getSchedule = (): ScheduleItem[] => {
    return schedule.map(item => ({
        ...item,
        icon: item.icon as keyof typeof ICONS,
        category: item.category as 'Planting' | 'Maintenance' | 'Harvest' | 'Planning'
    }));
};

export const getAgroGoodById = (id: string): AgroGood | undefined => {
  const good = agroGoods.find((good) => good.id === id);
  if (good) {
    return { 
        ...good, 
        icon: good.icon as keyof typeof ICONS,
        name: t.goods[good.id as keyof typeof t.goods] || good.name,
        description: t.descriptions[good.id as keyof typeof t.descriptions] || good.description 
    };
  }
  return undefined;
};

export const getAveragePrice = (history: PriceData[]): number => {
    if (history.length === 0) return 0;
    const sum = history.reduce((acc, curr) => acc + curr.price, 0);
    return parseFloat((sum / history.length).toFixed(2));
}

export const getPriceChangePercentage = (current: number, last: number): number => {
    if (last === 0) return 0;
    const percentage = ((current - last) / last) * 100;
    return parseFloat(percentage.toFixed(2));
}

    