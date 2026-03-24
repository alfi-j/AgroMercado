
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FaSync, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { type AgroGood, getPriceChangePercentage, ICONS } from '@/lib/data';
import { useSettings } from '@/contexts/SettingsContext';
import { Skeleton } from './ui/skeleton';

const refreshData = (goods: AgroGood[]): AgroGood[] => {
  return goods.map(good => {
    const newPrice = good.currentPrice * (1 + (Math.random() - 0.5) * 0.05); // +/- 2.5%
    return {
      ...good,
      lastPrice: good.currentPrice,
      currentPrice: parseFloat(newPrice.toFixed(2)),
    };
  });
};

function CommoditySkeleton() {
    return (
        <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-lg" />
                    <Skeleton className="h-6 w-28" />
                </div>
            </CardHeader>
            <CardContent>
                <Skeleton className="w-32 h-8 mb-2" />
                <Skeleton className="w-24 h-5" />
            </CardContent>
        </Card>
    );
}

export function DashboardClient({ initialGoods }: { initialGoods: AgroGood[] }) {
  const [goods, setGoods] = useState<AgroGood[]>(initialGoods || []);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { formatCurrency, t } = useSettings();

  useEffect(() => {
    const fetchCommodities = async () => {
        if (initialGoods && initialGoods.length > 0) {
            setGoods(initialGoods);
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        try {
            const response = await fetch('/api/commodities');
            const data = await response.json();
            setGoods(data);
        } catch (error) {
            console.error("Failed to fetch commodities", error);
        } finally {
            setIsLoading(false);
        }
    };
    fetchCommodities();
  }, [initialGoods]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setGoods(prevGoods => refreshData(prevGoods));
      setIsRefreshing(false);
    }, 700);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline text-foreground">{t.dashboard.title}</h1>
          <p className="text-muted-foreground">{t.dashboard.description}</p>
        </div>
        <Button onClick={handleRefresh} disabled={isRefreshing || isLoading} className="w-full sm:w-auto">
          <FaSync className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          {isRefreshing ? t.dashboard.refreshing : t.dashboard.refresh}
        </Button>
      </div>

       {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[...Array(6)].map((_, i) => <CommoditySkeleton key={i} />)}
            </div>
        ) : (
          <AnimatePresence>
            <motion.div 
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {goods.map((good) => {
                const percentageChange = getPriceChangePercentage(good.currentPrice, good.lastPrice);
                const isPositive = percentageChange >= 0;
                const Icon = ICONS[good.icon];

                return (
                  <motion.div
                    key={good.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Link href={`/products/${good.id}`} className="block group">
                      <Card className="h-full transition-all duration-300 border-2 border-transparent group-hover:shadow-lg group-hover:border-primary/50">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10">
                              {Icon && <Icon className="w-6 h-6 text-primary" />}
                            </div>
                            <CardTitle className="text-lg sm:text-xl font-headline">{t.goods[good.id as keyof typeof t.goods] || good.name}</CardTitle>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl sm:text-3xl font-bold text-foreground">
                            {formatCurrency(good.currentPrice)}
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                            <Badge variant={isPositive ? 'default' : 'destructive'} className="flex items-center">
                               {isPositive ? <FaArrowUp className="w-4 h-4 mr-1"/> : <FaArrowDown className="w-4 h-4 mr-1" />}
                               {percentageChange > 0 ? '+' : ''}{percentageChange.toFixed(2)}%
                            </Badge>
                            <span>{t.dashboard.vsLastPrice}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
      )}
    </div>
  );
}
