"use client";

import { useMemo, useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowUp, ArrowDown, LineChart as LineChartIcon, CalendarDays, Wallet, BookOpen } from 'lucide-react';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';
import { Line, LineChart, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { type AgroGood, getAveragePrice, getPriceChangePercentage, ICONS } from '@/lib/data';
import { useSettings } from '@/contexts/SettingsContext';
import { generateGuide } from '@/ai/flows/generate-guide-flow';
import { Button } from './ui/button';
import { Skeleton } from './ui/skeleton';

export function ProductDetailClient({ good }: { good: AgroGood }) {
  const { formatCurrency, settings, t } = useSettings();
  const [guide, setGuide] = useState<string | null>(null);
  const [isLoadingGuide, setIsLoadingGuide] = useState(false);

  const chartData = useMemo(() => good.priceHistory.map(p => ({
    date: p.date,
    price: p.price,
  })), [good.priceHistory]);

  const chartConfig = {
    price: {
      label: `${t.product.price} (${settings.currency})`,
      color: "hsl(var(--primary))",
    },
  } satisfies ChartConfig;

  const percentageChange = getPriceChangePercentage(good.currentPrice, good.lastPrice);
  const isPositive = percentageChange >= 0;
  const averagePrice = getAveragePrice(good.priceHistory);
  const Icon = ICONS[good.icon];

  const handleGenerateGuide = async () => {
    setIsLoadingGuide(true);
    setGuide(null);
    try {
      const result = await generateGuide({ cropName: good.name });
      setGuide(result.guide);
    } catch (error) {
      console.error("Failed to generate guide:", error);
      setGuide(t.product.guideError);
    } finally {
      setIsLoadingGuide(false);
    }
  };


  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary/10">
            {Icon && <Icon className="w-8 h-8 text-primary" />}
        </div>
        <div>
            <h1 className="text-4xl font-bold font-headline">{t.goods[good.id] || good.name}</h1>
            <p className="text-muted-foreground">{t.descriptions[good.id] || good.description}</p>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.product.currentPrice}</CardTitle>
            <Wallet className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(good.currentPrice)}</div>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                <Badge variant={isPositive ? 'default' : 'destructive'} className="flex items-center">
                    {isPositive ? <ArrowUp className="w-3 h-3 mr-0.5"/> : <ArrowDown className="w-3 h-3 mr-0.5" />}
                    {percentageChange > 0 ? '+' : ''}{percentageChange.toFixed(2)}%
                </Badge>
                <span>{t.product.fromLastPrice}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.product.thirtyDayAverage}</CardTitle>
            <CalendarDays className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(averagePrice)}</div>
            <p className="text-xs text-muted-foreground">{t.product.thirtyDayAverageDesc}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LineChartIcon className="w-5 h-5" />
            {t.product.thirtyDayTrend}
          </CardTitle>
          <CardDescription>{t.product.thirtyDayTrendDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <LineChart
              accessibilityLayer
              data={chartData}
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => new Date(value).toLocaleDateString(settings.language, { month: 'short', day: 'numeric' })}
              />
              <YAxis 
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                domain={['dataMin - (dataMax-dataMin)*0.1', 'dataMax + (dataMax-dataMin)*0.1']}
                tickFormatter={(value) => formatCurrency(Number(value)).replace(/(\.00|,[0-9]*)/g, '')}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent 
                    nameKey="price" 
                    labelFormatter={(label, payload) => payload?.[0]?.payload.date ? new Date(payload[0].payload.date).toLocaleDateString(settings.language, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : ''}
                    formatter={(value) => formatCurrency(Number(value))}
                />}
              />
              <Line
                dataKey="price"
                type="monotone"
                stroke="var(--color-price)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            {t.product.growingGuide}
          </CardTitle>
          <CardDescription>{t.product.growingGuideDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          {!guide && !isLoadingGuide && (
             <Button onClick={handleGenerateGuide}>
                {t.product.generateGuide}
             </Button>
          )}
          {isLoadingGuide && (
            <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
            </div>
          )}
          {guide && (
            <div className="prose prose-sm max-w-none text-foreground whitespace-pre-wrap">
              {guide}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
