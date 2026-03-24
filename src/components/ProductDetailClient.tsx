
"use client";

import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { BsGraphUp, BsCalendarDate, BsWallet2, BsBook } from 'react-icons/bs';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';
import { Line, LineChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { type AgroGood, getAveragePrice, getPriceChangePercentage, ICONS } from '@/lib/data';
import { useSettings } from '@/contexts/SettingsContext';

export function ProductDetailClient({ good }: { good: AgroGood }) {
  const { formatCurrency, settings, t } = useSettings();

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
  const guide = t.guides[good.id as keyof typeof t.guides];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <div className="p-3 rounded-lg bg-primary/10">
            {Icon && <Icon className="w-8 h-8 text-primary" />}
        </div>
        <div className="text-center sm:text-left">
            <h1 className="text-3xl sm:text-4xl font-bold font-headline">{t.goods[good.id as keyof typeof t.goods] || good.name}</h1>
            <p className="text-muted-foreground">{t.descriptions[good.id as keyof typeof t.descriptions] || good.description}</p>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.product.currentPrice}</CardTitle>
            <BsWallet2 className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(good.currentPrice)}</div>
            <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                <Badge variant={isPositive ? 'default' : 'destructive'} className="flex items-center">
                    {isPositive ? <FaArrowUp className="w-3 h-3 mr-0.5"/> : <FaArrowDown className="w-3 h-3 mr-0.5" />}
                    {percentageChange > 0 ? '+' : ''}{percentageChange.toFixed(2)}%
                </Badge>
                <span>{t.product.fromLastPrice}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.product.thirtyDayAverage}</CardTitle>
            <BsCalendarDate className="w-4 h-4 text-muted-foreground" />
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
            <BsGraphUp className="w-5 h-5" />
            {t.product.thirtyDayTrend}
          </CardTitle>
          <CardDescription>{t.product.thirtyDayTrendDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[250px] sm:h-[300px] w-full">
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

      {guide && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BsBook className="w-5 h-5" />
                {t.product.growingGuide}
              </CardTitle>
              <CardDescription>{t.product.growingGuideDesc}</CardDescription>
            </CardHeader>
            <CardContent>
                    <div className="prose prose-sm max-w-none text-foreground dark:prose-invert">
                        <ReactMarkdown>{guide}</ReactMarkdown>
                    </div>
            </CardContent>
          </Card>
      )}
    </div>
  );
}
