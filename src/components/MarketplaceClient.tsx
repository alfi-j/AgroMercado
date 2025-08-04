
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { type Product, getAgroGoodById, ICONS } from '@/lib/data';
import { useSettings } from '@/contexts/SettingsContext';
import { Skeleton } from './ui/skeleton';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { GiTomato } from 'react-icons/gi';

function ProductSkeleton() {
    return (
        <Card>
            <Skeleton className="w-full h-48 rounded-t-lg" />
            <CardContent className="p-4">
                <Skeleton className="w-3/4 h-6 mb-2" />
                <Skeleton className="w-1/2 h-8 mb-4" />
                <Skeleton className="w-1/4 h-5 mb-4" />
                <div className="flex items-center gap-2">
                    <Skeleton className="w-5 h-5" />
                    <Skeleton className="w-1/3 h-4" />
                </div>
            </CardContent>
        </Card>
    );
}

export function MarketplaceClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { formatCurrency, t } = useSettings();
  const [isMounted, setIsMounted] = useState(false);

  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  
  useEffect(() => {
    setIsMounted(true);
    try {
      const storedProducts = localStorage.getItem('agroMarketProducts');
      if (storedProducts) {
        setProducts(JSON.parse(storedProducts));
      } else {
        setProducts(initialProducts);
      }
    } catch (error) {
      console.error("Could not load products from localStorage", error);
      setProducts(initialProducts);
    } finally {
        setIsLoading(false);
    }
  }, [initialProducts]);

  const filteredProducts = products
    .filter(p => p.status === 'available')
    .filter(product => product.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(product => category === 'all' || product.category === category)
    .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground font-headline">{t.marketplace.title}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{t.marketplace.description}</p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row">
          <Input 
            placeholder={t.marketplace.searchPlaceholder}
            className="flex-1"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex gap-4">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder={t.marketplace.filters.category} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t.marketplace.filters.allCategories}</SelectItem>
                <SelectItem value="grain">{t.marketplace.filters.grain}</SelectItem>
                <SelectItem value="fruit">{t.marketplace.filters.fruit}</SelectItem>
                <SelectItem value="vegetable">{t.marketplace.filters.vegetable}</SelectItem>
                <SelectItem value="livestock">{t.marketplace.filters.livestock}</SelectItem>
                 <SelectItem value="other">{t.marketplace.filters.other}</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder={t.marketplace.filters.sortBy} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">{t.marketplace.filters.newest}</SelectItem>
                <SelectItem value="price-asc">{t.marketplace.filters.priceAsc}</SelectItem>
                <SelectItem value="price-desc">{t.marketplace.filters.priceDesc}</SelectItem>
              </SelectContent>
            </Select>
          </div>
      </div>

       {isLoading && !isMounted ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {[...Array(8)].map((_, i) => <ProductSkeleton key={i} />)}
            </div>
        ) : (
          <AnimatePresence>
            <motion.div 
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {filteredProducts.map((product) => {
                    let Icon = null;
                    if (product.title.toLowerCase().includes('tomatoes')) {
                        Icon = GiTomato;
                    } else {
                        const agroGood = getAgroGoodById(product.category === 'grain' ? product.title.toLowerCase().split(' ')[1] : product.title.toLowerCase());
                        if (agroGood) {
                            Icon = ICONS[agroGood.icon];
                        }
                    }

                  return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Link href={`/marketplace/${product.id}`} className="block group">
                      <Card className="h-full overflow-hidden transition-all duration-300 border-2 border-transparent group-hover:shadow-lg group-hover:border-primary/50">
                        <div className="relative flex items-center justify-center w-full bg-muted h-48">
                            {Icon ? (
                                <Icon className="w-24 h-24 text-primary/70 transition-transform duration-300 group-hover:scale-110" />
                            ) : (
                                <div className="w-24 h-24 bg-background rounded-md" />
                            )}
                             <Badge className="absolute top-2 right-2" variant={product.status === 'available' ? 'default' : 'destructive'}>{product.status}</Badge>
                        </div>
                        <CardContent className="p-4">
                          <h3 className="text-lg font-semibold font-headline">{product.title}</h3>
                          <p className="mt-2 text-2xl font-bold text-foreground">
                            {formatCurrency(product.price)}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">{t.marketplace.perUnit.replace('{unit}', product.unit)}</p>
                          
                           <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
                            <FaMapMarkerAlt className="w-4 h-4" />
                            <span>{product.location}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                )})}
            </motion.div>
          </AnimatePresence>
      )}
      {filteredProducts.length === 0 && !isLoading && (
        <div className="py-24 text-center">
            <h3 className="text-2xl font-semibold">{t.marketplace.noProducts.title}</h3>
            <p className="mt-2 text-muted-foreground">{t.marketplace.noProducts.description}</p>
        </div>
      )}
    </div>
  );
}
