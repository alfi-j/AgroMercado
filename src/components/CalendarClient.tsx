
"use client";

import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DayPicker } from "react-day-picker";
import {
  isSameDay, getDaysInMonth, startOfMonth, format,
  addDays, startOfDay, isAfter,
} from "date-fns";
import { es } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogFooter, DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type ScheduleItem, ICONS, getAgroGoods } from "@/lib/data";
import { useSettings } from "@/contexts/SettingsContext";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  generateWeather, getHourlyData, getPlantingAdvisory,
  type DailyWeather, type WeatherCondition, type RiskLevel,
} from "@/lib/weather";
import {
  FaChevronLeft, FaChevronRight, FaPlusCircle, FaRegCalendarAlt,
  FaBox, FaBriefcase, FaPen, FaTrash, FaSeedling, FaWind, FaFire,
  FaSnowflake, FaThermometerHalf, FaTint, FaLeaf, FaEye,
  FaSun, FaCloud, FaSmog, FaBolt, FaCloudRain, FaCheckCircle,
  FaExclamationTriangle, FaTimesCircle, FaInfoCircle, FaTachometerAlt,
} from "react-icons/fa";
import { BsDropletHalf, BsWind, BsSunrise, BsCloudRainFill } from "react-icons/bs";

// ─── Constants ────────────────────────────────────────────────────────────────

const CAT_COLORS: Record<string, string> = {
  Planting:    "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-200",
  Maintenance: "bg-blue-100  text-blue-800  border-blue-200  dark:bg-blue-900/50  dark:text-blue-200",
  Harvest:     "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-200",
  Planning:    "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/50 dark:text-purple-200",
};
const CAT_DOT: Record<string, string> = {
  Planting: "bg-green-500", Maintenance: "bg-blue-500",
  Harvest:  "bg-yellow-500", Planning:   "bg-purple-500",
};

// ─── Task form schema ─────────────────────────────────────────────────────────

const scheduleSchema = z.object({
  id:           z.string().optional(),
  task:         z.string().min(3),
  category:     z.enum(["Planting","Maintenance","Harvest","Planning"]),
  cropId:       z.string(),
  date:         z.date(),
  productsUsed: z.string().optional(),
  workDays:     z.coerce.number().optional(),
});
type SFV = z.infer<typeof scheduleSchema>;
const DEFAULT_FORM: Partial<SFV> = {
  task: "", category: "Maintenance", cropId: "maize",
  date: new Date(), productsUsed: "", workDays: undefined,
};

// ─── Weather icon ─────────────────────────────────────────────────────────────

function WeatherIcon({ condition, className }: { condition: WeatherCondition; className?: string }) {
  const map: Record<WeatherCondition, { Icon: any; cls: string }> = {
    "clear":        { Icon: FaSun,       cls: "text-amber-400" },
    "partly-cloudy":{ Icon: FaCloud,     cls: "text-sky-400" },
    "cloudy":       { Icon: FaCloud,     cls: "text-slate-400" },
    "light-rain":   { Icon: FaCloudRain, cls: "text-blue-400" },
    "heavy-rain":   { Icon: FaCloudRain, cls: "text-blue-600" },
    "thunderstorm": { Icon: FaBolt,      cls: "text-violet-500" },
    "fog":          { Icon: FaSmog,      cls: "text-slate-400" },
    "snow":         { Icon: FaSnowflake, cls: "text-sky-300" },
  };
  const { Icon, cls } = map[condition] ?? { Icon: FaCloud, cls: "text-slate-400" };
  return <Icon className={cn(cls, className)} />;
}

function conditionLabel(c: WeatherCondition) {
  return {
    "clear": "Clear", "partly-cloudy": "Partly Cloudy", "cloudy": "Cloudy",
    "light-rain": "Light Rain", "heavy-rain": "Heavy Rain",
    "thunderstorm": "Thunderstorm", "fog": "Fog", "snow": "Snow",
  }[c] ?? c;
}

// ─── Risk badge ───────────────────────────────────────────────────────────────

function RiskBadge({ level, label }: { level: RiskLevel | "open" | "marginal" | "closed"; label: string }) {
  const cfg = {
    none:     { cls: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-300", Icon: FaCheckCircle },
    low:      { cls: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-300", Icon: FaInfoCircle },
    medium:   { cls: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/40 dark:text-orange-300", Icon: FaExclamationTriangle },
    high:     { cls: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/40 dark:text-red-300", Icon: FaTimesCircle },
    open:     { cls: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/40 dark:text-green-300", Icon: FaCheckCircle },
    marginal: { cls: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-300", Icon: FaExclamationTriangle },
    closed:   { cls: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/40 dark:text-red-300", Icon: FaTimesCircle },
  }[level] ?? { cls: "bg-gray-100 text-gray-700 border-gray-200", Icon: FaInfoCircle };

  return (
    <div className={cn("flex items-center gap-1.5 text-xs font-medium border rounded-md px-2 py-1.5", cfg.cls)}>
      <cfg.Icon className="w-3 h-3 flex-shrink-0" />
      <span>{label}</span>
    </div>
  );
}

// ─── Metric card ──────────────────────────────────────────────────────────────

function MetricCard({
  icon: Icon, iconCls, label, value, sub,
}: { icon: any; iconCls?: string; label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-border/60 bg-muted/30 p-3">
      <Icon className={cn("w-4 h-4 mt-0.5 flex-shrink-0", iconCls ?? "text-muted-foreground")} />
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground leading-none mb-1">{label}</p>
        <p className="text-sm font-semibold leading-none">{value}</p>
        {sub && <p className="text-[10px] text-muted-foreground mt-1">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Task card ────────────────────────────────────────────────────────────────

function TaskCard({
  item, onEdit, onDelete, t,
}: { item: ScheduleItem; onEdit: (i: ScheduleItem) => void; onDelete: (id: string) => void; t: any }) {
  const Icon = ICONS[item.icon];
  return (
    <div className="rounded-lg border border-border bg-card p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <Badge className={cn("text-xs mb-1.5", CAT_COLORS[item.category])}>
            {t.schedule.categories[item.category.toLowerCase() as keyof typeof t.schedule.categories] ?? item.category}
          </Badge>
          <p className="text-sm font-semibold leading-snug">{item.task}</p>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
          {Icon && <Icon className="w-4 h-4" />}
          <span className="hidden sm:inline">{t.goods[item.cropId as keyof typeof t.goods]}</span>
        </div>
      </div>
      {(item.productsUsed || item.workDays !== undefined) && (
        <div className="space-y-1 pt-1 border-t border-border/40">
          {item.productsUsed && (
            <div className="flex items-start gap-2 text-xs text-muted-foreground">
              <FaBox className="w-3 h-3 mt-0.5 flex-shrink-0" />
              <span>{item.productsUsed}</span>
            </div>
          )}
          {item.workDays !== undefined && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <FaBriefcase className="w-3 h-3 flex-shrink-0" />
              <span>{item.workDays} {t.schedule.taskDetails.workDays.toLowerCase()}</span>
            </div>
          )}
        </div>
      )}
      <div className="flex gap-1.5 pt-0.5">
        <Button variant="outline" size="sm" className="h-7 text-xs px-2 flex-1" onClick={() => onEdit(item)}>
          <FaPen className="w-3 h-3 mr-1" />{t.schedule.editTask}
        </Button>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm" className="h-7 text-xs px-2 flex-1">
              <FaTrash className="w-3 h-3 mr-1" />{t.schedule.deleteTask}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t.schedule.deleteConfirmation.title}</AlertDialogTitle>
              <AlertDialogDescription>{t.schedule.deleteConfirmation.description}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t.schedule.deleteConfirmation.cancel}</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(item.id)}>
                {t.schedule.deleteConfirmation.confirm}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

// ─── Planting suitability bar ─────────────────────────────────────────────────

function SuitabilityBar({ score }: { score: number }) {
  const color =
    score >= 85 ? "bg-green-500"  :
    score >= 70 ? "bg-lime-500"   :
    score >= 50 ? "bg-yellow-500" :
    score >= 30 ? "bg-orange-500" : "bg-red-500";
  const label =
    score >= 85 ? "Excellent" : score >= 70 ? "Good" :
    score >= 50 ? "Fair"      : score >= 30 ? "Poor" : "Adverse";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">Planting Suitability</span>
        <span className="font-bold">{score}/100 — {label}</span>
      </div>
      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
        <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function CalendarClient({ initialSchedule }: { initialSchedule: ScheduleItem[] }) {
  const { t, settings } = useSettings();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [showMobilePanel, setShowMobilePanel] = useState(false);

  const localeObj    = settings.language === "es" ? es : undefined;
  const localeString = settings.language === "es" ? "es-ES" : "en-US";

  const form = useForm<SFV>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: DEFAULT_FORM,
  });

  // ── Persist schedule ────────────────────────────────────────────────────────
  useEffect(() => {
    setIsMounted(true);
    try {
      const stored = localStorage.getItem("agroMarketSchedule");
      const parsed: ScheduleItem[] = stored ? JSON.parse(stored) : [];
      const combined = [...initialSchedule];
      const ids = new Set(initialSchedule.map(i => i.id));
      for (const item of parsed) if (!ids.has(item.id)) combined.push(item);
      setSchedule(
        combined
          .map(i => ({ ...i, date: new Date(i.date).toISOString().split("T")[0] }))
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      );
    } catch { setSchedule(initialSchedule); }
  }, [initialSchedule]);

  useEffect(() => {
    if (isMounted) {
      try { localStorage.setItem("agroMarketSchedule", JSON.stringify(schedule)); } catch { /**/ }
    }
  }, [schedule, isMounted]);

  // ── Generate weather for all days in the displayed month ───────────────────
  const weatherByDate = useMemo<Record<string, DailyWeather>>(() => {
    const result: Record<string, DailyWeather> = {};
    const days = getDaysInMonth(month);
    for (let d = 1; d <= days; d++) {
      const date = new Date(month.getFullYear(), month.getMonth(), d);
      const w = generateWeather(date, settings.country.code);
      result[w.date] = w;
    }
    // Also generate for the selected day's 7-day forecast window
    for (let i = 0; i < 7; i++) {
      const date = addDays(selectedDate, i);
      const key = date.toISOString().split("T")[0];
      if (!result[key]) result[key] = generateWeather(date, settings.country.code);
    }
    return result;
  }, [month, selectedDate, settings.country.code]);

  // ── Task index ──────────────────────────────────────────────────────────────
  const tasksByDate = useMemo<Record<string, ScheduleItem[]>>(() => {
    return schedule.reduce((acc, task) => {
      const d = new Date(task.date);
      const local = new Date(d.getTime() + d.getTimezoneOffset() * 60000);
      const key = local.toISOString().split("T")[0];
      if (!acc[key]) acc[key] = [];
      acc[key].push(task);
      return acc;
    }, {} as Record<string, ScheduleItem[]>);
  }, [schedule]);

  // ── Selected day data ───────────────────────────────────────────────────────
  const selectedKey = selectedDate.toISOString().split("T")[0];
  const selectedWeather = weatherByDate[selectedKey];
  const selectedTasks   = tasksByDate[selectedKey] ?? [];
  const advisory        = selectedWeather ? getPlantingAdvisory(selectedWeather) : null;
  const hourly          = selectedWeather ? getHourlyData(selectedWeather) : [];

  const sevenDayForecast = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => {
      const date = addDays(selectedDate, i);
      const key  = date.toISOString().split("T")[0];
      return { date, weather: weatherByDate[key] ?? generateWeather(date, settings.country.code) };
    }),
    [selectedDate, weatherByDate, settings.country.code]
  );

  const upcomingTasks = useMemo(() => {
    const today = startOfDay(new Date());
    return schedule
      .filter(item => {
        const d = new Date(item.date);
        return isAfter(new Date(d.getTime() + d.getTimezoneOffset() * 60000), today);
      })
      .slice(0, 5);
  }, [schedule]);

  // Cumulative GDD for selected month up to selected date
  const cumulativeGDD = useMemo(() => {
    return Object.entries(weatherByDate)
      .filter(([key]) => key <= selectedKey && key.startsWith(
        `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}`
      ))
      .reduce((sum, [, w]) => sum + w.gdd, 0);
  }, [weatherByDate, selectedKey, selectedDate]);

  // ── Form handlers ───────────────────────────────────────────────────────────
  const openAdd = (date?: Date) => {
    form.reset({ ...DEFAULT_FORM, task: "", workDays: undefined, date: date ?? selectedDate });
    setIsDialogOpen(true);
  };

  const onSubmit = (data: SFV) => {
    const agroGood = getAgroGoods().find(g => g.id === data.cropId);
    if (!agroGood) return;
    const d = new Date(data.date);
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    const item: ScheduleItem = {
      id:           data.id ?? new Date().toISOString(),
      task:         data.task,
      category:     data.category,
      cropId:       data.cropId,
      icon:         agroGood.icon,
      date:         local.toISOString().split("T")[0],
      productsUsed: data.productsUsed,
      workDays:     data.workDays,
    };
    setSchedule(prev =>
      (data.id ? prev.map(i => (i.id === data.id ? item : i)) : [...prev, item])
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    );
    form.reset({ ...DEFAULT_FORM, task: "", workDays: undefined });
    setIsDialogOpen(false);
  };

  const handleEdit = (item: ScheduleItem) => {
    const d = new Date(item.date);
    form.reset({
      id: item.id, task: item.task, category: item.category,
      cropId: item.cropId, productsUsed: item.productsUsed, workDays: item.workDays,
      date: new Date(d.getTime() + d.getTimezoneOffset() * 60000),
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => setSchedule(prev => prev.filter(i => i.id !== id));

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    setShowMobilePanel(true);
  };

  const agroGoods  = getAgroGoods();
  const categories = Object.keys(t.schedule.categories) as (keyof typeof t.schedule.categories)[];

  if (!isMounted) return null;

  // ── Day detail panel (shared between desktop sidebar and mobile sheet) ──────
  const DayPanel = () => {
    if (!selectedWeather) return null;
    const w = selectedWeather;
    const adv = advisory!;

    return (
      <div className="space-y-5">

        {/* ── Hero card ──────────────────────────────────────────────────── */}
        <div className="rounded-xl border border-border bg-gradient-to-br from-sky-50 to-blue-100 dark:from-sky-950/30 dark:to-blue-950/30 p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {format(selectedDate, "EEEE, MMMM d", { locale: localeObj })}
              </p>
              <div className="flex items-end gap-2 mt-1">
                <span className="text-5xl font-bold leading-none">{w.high}°</span>
                <span className="text-2xl text-muted-foreground font-medium mb-1">/{w.low}°</span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Feels like {w.feelsLike}°C · {conditionLabel(w.condition)}
              </p>
            </div>
            <WeatherIcon condition={w.condition} className="w-16 h-16 opacity-90" />
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><FaTint className="w-3 h-3 text-blue-400" />{w.humidity}%</span>
            <span className="flex items-center gap-1"><FaWind className="w-3 h-3 text-slate-400" />{w.windSpeed} km/h {w.windDir}</span>
            <span className="flex items-center gap-1"><FaSun className="w-3 h-3 text-amber-400" />UV {w.uvIndex}</span>
            <span className="flex items-center gap-1"><BsCloudRainFill className="w-3 h-3 text-blue-400" />{w.precipProb}%</span>
          </div>
        </div>

        {/* ── Hourly strip ───────────────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Hourly</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {hourly.map(h => (
              <div key={h.hour} className="flex-shrink-0 flex flex-col items-center gap-1.5 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 min-w-[52px]">
                <span className="text-xs text-muted-foreground">{h.hour === 0 ? "12am" : h.hour < 12 ? `${h.hour}am` : h.hour === 12 ? "12pm" : `${h.hour - 12}pm`}</span>
                <WeatherIcon condition={h.condition} className="w-4 h-4" />
                <span className="text-xs font-semibold">{h.temp}°</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── 7-day forecast ─────────────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">7-Day Forecast</p>
          <div className="space-y-1">
            {sevenDayForecast.map(({ date, weather: fw }, i) => (
              <button
                key={i}
                onClick={() => { setSelectedDate(date); setMonth(startOfMonth(date)); }}
                className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted transition-colors text-left"
              >
                <span className="text-xs text-muted-foreground w-8 flex-shrink-0">
                  {i === 0 ? "Today" : format(date, "EEE", { locale: localeObj })}
                </span>
                <WeatherIcon condition={fw.condition} className="w-4 h-4 flex-shrink-0" />
                <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden mx-2">
                  <div className="h-full rounded-full bg-primary/40" style={{ width: `${fw.precipProb}%` }} />
                </div>
                <span className="text-xs text-blue-500 w-8 text-right flex-shrink-0">{fw.precipProb}%</span>
                <span className="text-xs font-medium w-8 text-right flex-shrink-0">{fw.high}°</span>
                <span className="text-xs text-muted-foreground w-8 text-right flex-shrink-0">{fw.low}°</span>
              </button>
            ))}
          </div>
        </div>

        <Separator />

        {/* ── Atmospheric conditions ─────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Atmospheric Conditions</p>
          <div className="grid grid-cols-2 gap-2">
            <MetricCard icon={BsDropletHalf}    iconCls="text-blue-400"   label="Humidity"    value={`${w.humidity}%`}      sub={`Dew point ${w.dewPoint}°C`} />
            <MetricCard icon={FaWind}           iconCls="text-slate-400"  label="Wind"        value={`${w.windSpeed} km/h`} sub={`Gusts ${w.windGust} km/h · ${w.windDir}`} />
            <MetricCard icon={FaSun}            iconCls="text-amber-400"  label="UV Index"    value={String(w.uvIndex)}     sub={w.uvIndex >= 8 ? "Very High" : w.uvIndex >= 6 ? "High" : w.uvIndex >= 3 ? "Moderate" : "Low"} />
            <MetricCard icon={FaTachometerAlt}  iconCls="text-indigo-400" label="Pressure"    value={`${w.pressure} hPa`}  sub={w.pressure > 1013 ? "High pressure" : "Low pressure"} />
            <MetricCard icon={FaEye}            iconCls="text-sky-400"    label="Visibility"  value={`${w.visibility} km`} />
            <MetricCard icon={BsSunrise}        iconCls="text-amber-500"  label="Solar Rad."  value={`${w.solarRad} MJ/m²`} sub="Daily total" />
          </div>
        </div>

        <Separator />

        {/* ── Soil & crop water ──────────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Soil & Crop Water</p>
          <div className="grid grid-cols-2 gap-2">
            <MetricCard icon={FaThermometerHalf} iconCls="text-orange-400" label="Soil Temp (10 cm)" value={`${w.soilTemp}°C`} sub={w.soilTemp < 10 ? "Below optimum" : w.soilTemp > 30 ? "Above optimum" : "Good for germination"} />
            <MetricCard icon={FaTint}            iconCls="text-blue-500"   label="Soil Moisture"     value={`${w.soilMoisture}%`} sub={w.soilMoisture < 25 ? "Dry — irrigate" : w.soilMoisture > 70 ? "Saturated" : "Adequate"} />
            <MetricCard icon={FaLeaf}            iconCls="text-green-500"  label="ET₀"               value={`${w.et0} mm/day`}   sub="Ref. evapotranspiration" />
            <MetricCard icon={FaSeedling}        iconCls="text-lime-500"   label="Daily GDD"         value={`${w.gdd} °Cd`}      sub={`Month total: ${cumulativeGDD.toFixed(0)} °Cd`} />
          </div>
        </div>

        {/* ── Advanced agri metrics ──────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Advanced Metrics</p>
          <div className="grid grid-cols-3 gap-2">
            <MetricCard icon={BsWind}  iconCls="text-teal-400"  label="VPD"        value={`${w.vpd} kPa`}   sub={w.vpd > 2.5 ? "Crop stress" : w.vpd < 0.5 ? "Risk of disease" : "Optimal"} />
            <MetricCard icon={FaTint}  iconCls="text-sky-400"   label="Dew Point"  value={`${w.dewPoint}°C`} />
            <MetricCard icon={FaCloudRain} iconCls="text-blue-400" label="Rainfall" value={`${w.precipMm} mm`} sub={`${w.precipProb}% probability`} />
          </div>
        </div>

        <Separator />

        {/* ── Risk assessment ────────────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Risk Assessment</p>
          <div className="grid grid-cols-2 gap-2">
            <RiskBadge level={w.frostRisk}   label={`Frost Risk: ${w.frostRisk === 'none' ? 'None' : w.frostRisk.charAt(0).toUpperCase() + w.frostRisk.slice(1)}`} />
            <RiskBadge level={w.heatStress}  label={`Heat Stress: ${w.heatStress === 'none' ? 'None' : w.heatStress.charAt(0).toUpperCase() + w.heatStress.slice(1)}`} />
            <RiskBadge level={w.diseaseRisk} label={`Disease Pressure: ${w.diseaseRisk.charAt(0).toUpperCase() + w.diseaseRisk.slice(1)}`} />
            <RiskBadge level={w.sprayWindow} label={`Spray Window: ${w.sprayWindow.charAt(0).toUpperCase() + w.sprayWindow.slice(1)}`} />
          </div>
        </div>

        <Separator />

        {/* ── Planting advisory ──────────────────────────────────────────── */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Planting Advisory</p>
          <SuitabilityBar score={w.plantingSuitability} />
          <p className="text-sm leading-relaxed">{adv.headline}</p>
          <div className="rounded-lg border border-border/60 bg-blue-50 dark:bg-blue-950/20 p-3">
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">Irrigation</p>
            <p className="text-xs text-muted-foreground leading-relaxed">{adv.irrigationNote}</p>
          </div>
          {adv.tips.length > 0 && (
            <ul className="space-y-1.5">
              {adv.tips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  <span className="leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Separator />

        {/* ── Tasks for this day ─────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Tasks ({selectedTasks.length})
            </p>
            <Button size="sm" className="h-7 text-xs gap-1 px-2" onClick={() => openAdd(selectedDate)}>
              <FaPlusCircle className="w-3 h-3" />{t.schedule.addTask}
            </Button>
          </div>
          {selectedTasks.length > 0 ? (
            <div className="space-y-2">
              {selectedTasks.map(item => (
                <TaskCard key={item.id} item={item} onEdit={handleEdit} onDelete={handleDelete} t={t} />
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-xs text-muted-foreground border border-dashed rounded-lg">
              No tasks scheduled for this day
            </div>
          )}
        </div>

        {/* Upcoming tasks */}
        {upcomingTasks.length > 0 && (
          <>
            <Separator />
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Upcoming Tasks</p>
              <div className="space-y-1.5">
                {upcomingTasks.map(item => {
                  const d = new Date(item.date);
                  const local = new Date(d.getTime() + d.getTimezoneOffset() * 60000);
                  return (
                    <button
                      key={item.id}
                      className="w-full flex items-center gap-2 py-1.5 px-2 rounded-md hover:bg-muted transition-colors text-left"
                      onClick={() => { setSelectedDate(local); setMonth(startOfMonth(local)); }}
                    >
                      <span className={cn("w-2 h-2 rounded-full flex-shrink-0", CAT_DOT[item.category] ?? "bg-gray-400")} />
                      <span className="text-sm truncate flex-1">{item.task}</span>
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        {format(local, "MMM d", { locale: localeObj })}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  // ── Add / edit task dialog ──────────────────────────────────────────────────
  const TaskDialog = () => (
    <Dialog open={isDialogOpen} onOpenChange={open => {
      setIsDialogOpen(open);
      if (!open) form.reset({ ...DEFAULT_FORM, task: "", workDays: undefined });
    }}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{form.getValues("id") ? t.schedule.editTask : t.schedule.addTask}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="task" render={({ field }) => (
              <FormItem>
                <FormLabel>{t.schedule.form.task.label}</FormLabel>
                <FormControl><Input placeholder={t.schedule.form.task.placeholder} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.schedule.form.category.label}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder={t.schedule.form.category.placeholder} /></SelectTrigger></FormControl>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat.charAt(0).toUpperCase() + cat.slice(1)}>
                          {t.schedule.categories[cat]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="cropId" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.schedule.form.crop.label}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder={t.schedule.form.crop.placeholder} /></SelectTrigger></FormControl>
                    <SelectContent>
                      {agroGoods.map(g => (
                        <SelectItem key={g.id} value={g.id}>
                          {t.goods[g.id as keyof typeof t.goods] ?? g.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="date" render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t.schedule.form.date.label}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button variant="outline" className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                        {field.value ? format(field.value, "PPP", { locale: localeObj }) : <span>{t.schedule.form.date.placeholder}</span>}
                        <FaRegCalendarAlt className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarPicker mode="single" selected={field.value} onSelect={field.onChange} initialFocus locale={localeObj} />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="productsUsed" render={({ field }) => (
              <FormItem>
                <FormLabel>{t.schedule.form.products.label}</FormLabel>
                <FormControl><Textarea placeholder={t.schedule.form.products.placeholder} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="workDays" render={({ field }) => (
              <FormItem>
                <FormLabel>{t.schedule.form.workDays.label}</FormLabel>
                <FormControl>
                  <Input type="number" step="0.1" placeholder={t.schedule.form.workDays.placeholder} {...field}
                    onChange={e => field.onChange(e.target.value === "" ? undefined : +e.target.value)} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="ghost">{t.schedule.form.cancel}</Button></DialogClose>
              <Button type="submit">{t.schedule.form.save}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );

  // ── Page layout ─────────────────────────────────────────────────────────────
  return (
    <>
      <TaskDialog />

      <div className="flex -m-4 md:-m-6 lg:-m-8 min-h-[calc(100svh-4rem)]">

        {/* ── Calendar panel ─────────────────────────────────────────────── */}
        <div className="flex-1 min-w-0 flex flex-col">

          {/* Header */}
          <div className="sticky top-16 z-10 flex items-center justify-between px-4 md:px-5 py-3 border-b bg-background/95 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="h-8 w-8"
                onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                <FaChevronLeft className="w-3 h-3" />
              </Button>
              <h2 className="text-base font-bold font-headline min-w-[150px] text-center">
                {month.toLocaleDateString(localeString, { month: "long", year: "numeric" })}
              </h2>
              <Button variant="outline" size="icon" className="h-8 w-8"
                onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                <FaChevronRight className="w-3 h-3" />
              </Button>
              <Button variant="ghost" size="sm" className="text-xs h-8"
                onClick={() => { const t = new Date(); setMonth(startOfMonth(t)); setSelectedDate(t); }}>
                Today
              </Button>
            </div>
            <Button size="sm" className="gap-1.5 h-8" onClick={() => openAdd()}>
              <FaPlusCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.schedule.addTask}</span>
            </Button>
          </div>

          {/* Calendar grid */}
          <div className="flex-1 p-2 md:p-3 overflow-auto">
            <DayPicker
              locale={localeObj}
              month={month}
              onMonthChange={setMonth}
              mode="single"
              selected={selectedDate}
              onSelect={d => d && handleDayClick(d)}
              showOutsideDays
              fixedWeeks
              components={{
                Day: (props) => {
                  const key  = props.date.toISOString().split("T")[0];
                  const w    = weatherByDate[key];
                  const tasks = tasksByDate[key] ?? [];
                  const isOut = props.date.getMonth() !== month.getMonth();
                  const isToday    = isSameDay(props.date, new Date());
                  const isSelected = isSameDay(props.date, selectedDate);

                  return (
                    <button
                      onClick={() => handleDayClick(props.date)}
                      className={cn(
                        buttonVariants({ variant: "ghost" }),
                        "h-full w-full p-1 rounded-md flex flex-col items-center border",
                        "justify-start text-sm transition-colors",
                        isOut      && "opacity-30 border-transparent",
                        !isOut     && "border-border/40",
                        isToday && !isSelected && "border-primary/50 bg-accent/30 font-bold",
                        isSelected && "bg-primary/10 border-primary border-2 font-bold",
                        !isOut && !isSelected && "hover:bg-muted/60",
                      )}
                    >
                      {/* Top row: task dots + weather icon */}
                      <div className="flex justify-between w-full items-start">
                        <div className="flex flex-col gap-0.5 mt-0.5 ml-0.5">
                          {tasks.slice(0, 3).map((task, i) => (
                            <span key={i} className={cn("w-1.5 h-1.5 rounded-full", CAT_DOT[task.category] ?? "bg-gray-400")} />
                          ))}
                        </div>
                        {w && !isOut && (
                          <WeatherIcon condition={w.condition} className="w-5 h-5 sm:w-6 sm:h-6" />
                        )}
                      </div>
                      {/* Day number */}
                      <div className="flex-1 flex items-center justify-center text-base">
                        {props.date.getDate()}
                      </div>
                      {/* Temp range */}
                      {w && !isOut && (
                        <div className="text-[9px] sm:text-[10px] text-muted-foreground leading-none pb-0.5 font-medium">
                          {w.high}°/{w.low}°
                        </div>
                      )}
                    </button>
                  );
                },
                IconLeft:  () => null,
                IconRight: () => null,
              }}
              className="w-full"
              classNames={{
                table:     "w-full border-collapse",
                head_row:  "flex",
                head_cell: "text-muted-foreground w-full font-normal text-[0.75rem] pb-2 text-center",
                row:       "flex w-full mt-1",
                cell:      "h-20 sm:h-24 md:h-28 w-full p-0.5",
                day_today:  "",
                day_hidden: "invisible",
              }}
            />
          </div>
        </div>

        {/* ── Desktop right panel ────────────────────────────────────────── */}
        <aside className="hidden lg:block w-[360px] xl:w-[400px] border-l flex-shrink-0">
          <ScrollArea className="h-[calc(100svh-4rem)]">
            <div className="p-5">
              <DayPanel />
            </div>
          </ScrollArea>
        </aside>
      </div>

      {/* ── Mobile bottom sheet ─────────────────────────────────────────── */}
      {showMobilePanel && (
        <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-background border-t rounded-t-2xl shadow-2xl max-h-[80svh] flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0">
            <h3 className="font-semibold text-sm">
              {format(selectedDate, "MMMM d, yyyy", { locale: localeObj })}
            </h3>
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs"
              onClick={() => setShowMobilePanel(false)}>
              Close
            </Button>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-4">
              <DayPanel />
            </div>
          </ScrollArea>
        </div>
      )}
    </>
  );
}
