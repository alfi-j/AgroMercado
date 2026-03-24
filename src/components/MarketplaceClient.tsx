
"use client";

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type Product, type AgroGood, getAgroGoodById, ICONS, getPriceChangePercentage } from '@/lib/data';
import { useSettings } from '@/contexts/SettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { FaMapMarkerAlt, FaSync, FaArrowUp, FaArrowDown, FaSearch, FaPlus, FaChartLine, FaStore, FaFilter } from 'react-icons/fa';
import { GiTomato } from 'react-icons/gi';
import { cn } from '@/lib/utils';

const refreshGoods = (goods: AgroGood[]): AgroGood[] =>
  goods.map(good => {
    const newPrice = good.currentPrice * (1 + (Math.random() - 0.5) * 0.05);
    return { ...good, lastPrice: good.currentPrice, currentPrice: parseFloat(newPrice.toFixed(2)) };
  });

function ProductSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="w-full h-44 rounded-t-lg rounded-b-none" />
      <CardContent className="p-3 space-y-2">
        <Skeleton className="w-1/2 h-5" />
        <Skeleton className="w-3/4 h-4" />
        <Skeleton className="w-1/3 h-3" />
      </CardContent>
    </Card>
  );
}

function ProductCard({ product, formatCurrency, t }: { product: Product; formatCurrency: (v: number) => string; t: any }) {
  let Icon: any = null;
  if (product.title.toLowerCase().includes('tomatoes')) {
    Icon = GiTomato;
  } else {
    const agroGood = getAgroGoodById(
      product.category === 'grain'
        ? product.title.toLowerCase().split(' ')[1]
        : product.title.toLowerCase()
    );
    if (agroGood) Icon = ICONS[agroGood.icon];
  }

  return (
    <Link href={`/marketplace/${product.id}`} className="block group">
      <Card className="h-full overflow-hidden transition-all duration-200 border border-border group-hover:shadow-md group-hover:border-primary/30">
        <div className="relative flex items-center justify-center bg-muted h-44">
          {Icon ? (
            <Icon className="w-20 h-20 text-primary/60 transition-transform duration-200 group-hover:scale-110" />
          ) : (
            <div className="w-20 h-20 bg-background/50 rounded-md" />
          )}
          <Badge className="absolute top-2 left-2 text-xs capitalize" variant="secondary">
            {product.category}
          </Badge>
        </div>
        <CardContent className="p-3">
          <p className="text-lg font-bold text-foreground leading-none">{formatCurrency(product.price)}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{t.marketplace.perUnit.replace('{unit}', product.unit)}</p>
          <h3 className="text-sm font-medium font-headline mt-2 line-clamp-2 leading-snug">{product.title}</h3>
          <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
            <FaMapMarkerAlt className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{product.location}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export function MarketplaceClient({
  initialProducts,
  initialGoods,
}: {
  initialProducts: Product[];
  initialGoods: AgroGood[];
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [goods, setGoods] = useState<AgroGood[]>(initialGoods || []);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const { formatCurrency, t } = useSettings();
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    setIsMounted(true);
    try {
      const stored = localStorage.getItem('agroMarketProducts');
      setProducts(stored ? JSON.parse(stored) : initialProducts);
    } catch {
      setProducts(initialProducts);
    } finally {
      setIsLoading(false);
    }
  }, [initialProducts]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setGoods(prev => refreshGoods(prev));
      setIsRefreshing(false);
    }, 700);
  };

  const categories = [
    { value: 'all', label: t.marketplace.filters.allCategories },
    { value: 'grain', label: t.marketplace.filters.grain },
    { value: 'fruit', label: t.marketplace.filters.fruit },
    { value: 'vegetable', label: t.marketplace.filters.vegetable },
    { value: 'livestock', label: t.marketplace.filters.livestock },
    { value: 'other', label: t.marketplace.filters.other },
  ];

  const filteredProducts = useMemo(
    () =>
      products
        .filter(p => p.status === 'available')
        .filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()))
        .filter(p => category === 'all' || p.category === category)
        .filter(p => !minPrice || p.price >= parseFloat(minPrice))
        .filter(p => !maxPrice || p.price <= parseFloat(maxPrice))
        .sort((a, b) => {
          if (sortBy === 'price-asc') return a.price - b.price;
          if (sortBy === 'price-desc') return b.price - a.price;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }),
    [products, searchTerm, category, sortBy, minPrice, maxPrice]
  );

  const SidebarFilters = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold font-headline flex items-center gap-2">
          <FaStore className="text-primary" />
          {t.marketplace.title}
        </h1>
        {user?.role === 'farmer' && (
          <Link href="/my-listings">
            <Button size="sm" variant="outline" className="gap-1">
              <FaPlus className="w-3 h-3" />
              Sell
            </Button>
          </Link>
        )}
      </div>

      <Separator />

      <div className="space-y-4">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          {t.marketplace.filters.sortBy}
        </p>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="h-9 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">{t.marketplace.filters.newest}</SelectItem>
            <SelectItem value="price-asc">{t.marketplace.filters.priceAsc}</SelectItem>
            <SelectItem value="price-desc">{t.marketplace.filters.priceDesc}</SelectItem>
          </SelectContent>
        </Select>

        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Price Range</p>
          <div className="flex gap-2 items-center">
            <Input
              placeholder="Min"
              value={minPrice}
              onChange={e => setMinPrice(e.target.value)}
              type="number"
              className="h-8 text-sm"
            />
            <span className="text-muted-foreground text-xs flex-shrink-0">–</span>
            <Input
              placeholder="Max"
              value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              type="number"
              className="h-8 text-sm"
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            {t.marketplace.filters.category}
          </p>
          <div className="space-y-0.5">
            {categories.map(cat => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={cn(
                  'w-full text-left px-3 py-2 rounded-md text-sm transition-colors',
                  category === cat.value
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-foreground hover:bg-muted'
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
            <FaChartLine className="w-3 h-3" />
            Live Prices
          </p>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            <FaSync className={cn('w-3 h-3', isRefreshing && 'animate-spin')} />
          </Button>
        </div>
        <div className="space-y-0.5">
          {goods.map(good => {
            const pct = getPriceChangePercentage(good.currentPrice, good.lastPrice);
            const isPos = pct >= 0;
            const Icon = ICONS[good.icon];
            return (
              <Link
                key={good.id}
                href={`/products/${good.id}`}
                className="flex items-center justify-between py-1.5 px-2 rounded-md hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {Icon && <Icon className="w-4 h-4 text-primary/70 flex-shrink-0" />}
                  <span className="text-xs font-medium truncate">
                    {t.goods[good.id as keyof typeof t.goods] || good.name}
                  </span>
                </div>
                <div className="flex flex-col items-end ml-2 flex-shrink-0">
                  <span className="text-xs font-bold">{formatCurrency(good.currentPrice)}</span>
                  <span
                    className={cn(
                      'text-[10px] flex items-center gap-0.5',
                      isPos ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    )}
                  >
                    {isPos ? <FaArrowUp className="w-2 h-2" /> : <FaArrowDown className="w-2 h-2" />}
                    {pct > 0 ? '+' : ''}
                    {pct.toFixed(1)}%
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex -m-4 md:-m-6 lg:-m-8 min-h-[calc(100svh-4rem)]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-72 xl:w-80 border-r bg-background flex-shrink-0 overflow-y-auto">
        <ScrollArea className="h-full">
          <div className="p-5">
            <SidebarFilters />
          </div>
        </ScrollArea>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <div className="sticky top-16 z-10 bg-background/95 backdrop-blur-sm border-b px-4 md:px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder={t.marketplace.searchPlaceholder}
                className="pl-9 h-9"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden gap-1.5 flex-shrink-0"
              onClick={() => setShowMobileFilters(v => !v)}
            >
              <FaFilter className="w-3 h-3" />
              Filters
            </Button>
            <span className="hidden lg:block text-sm text-muted-foreground whitespace-nowrap">
              {filteredProducts.length} listings
            </span>
          </div>

          {/* Mobile: horizontal category chips */}
          <div className="lg:hidden flex gap-2 overflow-x-auto pb-1 mt-2 -mx-1 px-1">
            {categories.map(cat => (
              <button
                key={cat.value}
                onClick={() => setCategory(cat.value)}
                className={cn(
                  'flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-colors border',
                  category === cat.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-foreground border-border hover:bg-muted'
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Mobile expandable filters */}
          {showMobileFilters && (
            <div className="lg:hidden mt-3 pt-3 border-t grid grid-cols-2 gap-3">
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder={t.marketplace.filters.sortBy} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">{t.marketplace.filters.newest}</SelectItem>
                  <SelectItem value="price-asc">{t.marketplace.filters.priceAsc}</SelectItem>
                  <SelectItem value="price-desc">{t.marketplace.filters.priceDesc}</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-1.5 items-center col-span-1">
                <Input placeholder="Min $" value={minPrice} onChange={e => setMinPrice(e.target.value)} type="number" className="h-8 text-xs" />
                <span className="text-muted-foreground text-xs">–</span>
                <Input placeholder="Max $" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} type="number" className="h-8 text-xs" />
              </div>
            </div>
          )}
        </div>

        {/* Mobile: horizontal live price ticker */}
        <div className="lg:hidden flex gap-2 overflow-x-auto px-4 py-2 border-b bg-muted/30">
          {goods.map(good => {
            const pct = getPriceChangePercentage(good.currentPrice, good.lastPrice);
            const isPos = pct >= 0;
            const Icon = ICONS[good.icon];
            return (
              <Link key={good.id} href={`/products/${good.id}`} className="flex-shrink-0">
                <div className="flex items-center gap-1.5 bg-background border border-border rounded-lg px-2.5 py-1.5">
                  {Icon && <Icon className="w-3.5 h-3.5 text-primary/70 flex-shrink-0" />}
                  <div>
                    <p className="text-xs font-bold leading-none">{formatCurrency(good.currentPrice)}</p>
                    <p
                      className={cn(
                        'text-[10px] flex items-center gap-0.5 mt-0.5',
                        isPos ? 'text-green-600' : 'text-red-600'
                      )}
                    >
                      {isPos ? <FaArrowUp className="w-2 h-2" /> : <FaArrowDown className="w-2 h-2" />}
                      {pct > 0 ? '+' : ''}
                      {pct.toFixed(1)}%
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Product grid */}
        <div className="flex-1 p-4 md:p-6">
          {isLoading && !isMounted ? (
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <AnimatePresence>
              <motion.div
                className="grid gap-4 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {filteredProducts.map(product => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ProductCard product={product} formatCurrency={formatCurrency} t={t} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="py-24 text-center">
              <h3 className="text-2xl font-semibold">{t.marketplace.noProducts.title}</h3>
              <p className="mt-2 text-muted-foreground">{t.marketplace.noProducts.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
