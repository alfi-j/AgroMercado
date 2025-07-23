import { type LucideIcon, Coffee, Wheat, Leaf, Calendar } from 'lucide-react';

export const ICONS: Record<string, LucideIcon> = {
  Coffee: Coffee,
  Wheat: Wheat,
  Leaf: Leaf,
  Calendar: Calendar,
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

const generatePriceHistory = (basePrice: number, days = 30): PriceData[] => {
  const history: PriceData[] = [];
  let currentPrice = basePrice;
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    const fluctuation = (Math.random() - 0.45) * 0.1; // -4.5% to +5.5% change
    currentPrice *= (1 + fluctuation);

    history.push({
      date: date.toISOString().split('T')[0],
      price: parseFloat(currentPrice.toFixed(2)),
    });
  }
  return history;
};


const cocoaHistory = generatePriceHistory(8500);
const coffeeHistory = generatePriceHistory(180);
const maizeHistory = generatePriceHistory(4.5);

const agroGoods: AgroGood[] = [
  {
    id: 'cocoa',
    name: 'Cocoa',
    icon: 'Coffee',
    currentPrice: parseFloat(cocoaHistory[cocoaHistory.length - 1].price.toFixed(2)),
    lastPrice: parseFloat(cocoaHistory[cocoaHistory.length - 2].price.toFixed(2)),
    priceHistory: cocoaHistory,
    description: 'A key ingredient for chocolate, grown primarily in tropical regions. Prices are volatile due to weather and global demand.',
  },
  {
    id: 'coffee',
    name: 'Coffee',
    icon: 'Coffee',
    currentPrice: parseFloat(coffeeHistory[coffeeHistory.length - 1].price.toFixed(2)),
    lastPrice: parseFloat(coffeeHistory[coffeeHistory.length - 2].price.toFixed(2)),
    priceHistory: coffeeHistory,
    description: 'One of the world\'s most popular beverages. Arabica and Robusta are the two main varieties, with prices varying based on quality and origin.',
  },
  {
    id: 'maize',
    name: 'Maize (Corn)',
    icon: 'Wheat',
    currentPrice: parseFloat(maizeHistory[maizeHistory.length - 1].price.toFixed(2)),
    lastPrice: parseFloat(maizeHistory[maizeHistory.length - 2].price.toFixed(2)),
    priceHistory: maizeHistory,
    description: 'A staple food crop and a major source of animal feed and biofuel. Its market is influenced by energy prices and agricultural policies.',
  },
];

const schedule: ScheduleItem[] = [
    { id: '1', date: '2024-08-01', task: 'Prepare soil for planting', category: 'Planting', cropId: 'maize', icon: 'Wheat', workDays: 2 },
    { id: '2', date: '2024-08-05', task: 'Plant maize seeds', category: 'Planting', cropId: 'maize', icon: 'Wheat', workDays: 1.5 },
    { id: '3', date: '2024-08-15', task: 'Fertilize young coffee plants', category: 'Maintenance', cropId: 'coffee', icon: 'Coffee', productsUsed: 'NPK 15-15-15 Fertilizer', workDays: 1 },
    { id: '4', date: '2024-09-01', task: 'Begin cocoa pod harvesting', category: 'Harvest', cropId: 'cocoa', icon: 'Coffee', workDays: 5 },
    { id: '5', date: '2024-09-10', task: 'Review Q3 yield and plan Q4', category: 'Planning', cropId: 'maize', icon: 'Calendar', workDays: 0.5 },
];

export const getSchedule = (): ScheduleItem[] => {
    return schedule;
};


export const getAgroGoods = (): AgroGood[] => {
  return agroGoods.map(good => ({ ...good, name: t.goods[good.id as keyof typeof t.goods], description: t.descriptions[good.id as keyof typeof t.descriptions]}));
};

export const getAgroGoodById = (id: string): AgroGood | undefined => {
  const good = agroGoods.find((good) => good.id === id);
  if (good) {
    return { ...good, name: t.goods[good.id as keyof typeof t.goods], description: t.descriptions[good.id as keyof typeof t.descriptions] };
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

// Dummy translation function for server-side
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
