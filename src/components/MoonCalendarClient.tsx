

"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { DayPicker, type DayProps } from 'react-day-picker';
import { isSameDay, getDaysInMonth } from 'date-fns';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, AlertCircle, CalendarCheck2 } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { buttonVariants } from './ui/button';
import { type ScheduleItem } from '@/lib/data';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { locales } from '@/lib/locales';
import { es } from 'date-fns/locale';


interface MoonPhaseData {
  Error: number;
  ErrorMsg: string;
  TargetDate: string;
  Moon: string[];
  Index: number;
  Age: number;
  Phase: string;
  Distance: number;
  Illumination: number;
  SunAngularDiameter: number;
}

const legendPhases = (t: any) => [
    { name: t.moonCalendar.phases.newMoon, illumination: 0.01, phaseName: 'New Moon' },
    { name: t.moonCalendar.phases.firstQuarter, illumination: 0.5, phaseName: 'First Quarter' },
    { name: t.moonCalendar.phases.fullMoon, illumination: 1, phaseName: 'Full Moon' },
    { name: t.moonCalendar.phases.lastQuarter, illumination: 0.5, phaseName: 'Last Quarter' },
];

function MoonPhaseIcon({ illumination, phase, className }: { illumination: number, phase: string, className?: string }) {
    const size = className || "w-6 h-6";
    let darkness = Math.round(illumination * 100);

    // Waning phases need to be inverted for the gradient
    if (phase.toLowerCase().includes('waning')) {
        darkness = -darkness;
    }

    return (
        <div 
            title={phase}
            className={`${size} rounded-full overflow-hidden bg-gray-400 relative flex items-center justify-center border-2 border-slate-600`}
            style={{ 
                background: `linear-gradient(90deg, #1f2937 0%, #1f2937 ${50 - darkness/2}%, #fde047 ${50 - darkness/2}%, #fde047 ${50 + darkness/2}%, #1f2937 ${50 + darkness/2}%, #1f2937 100%)`
             }}
        >
        </div>
    );
}

const phaseApiMap: { [key: string]: string } = {
    "3rd Quarter": "Last Quarter",
    "Dark Moon": "New Moon",
    "1st Quarter": "First Quarter",
};

const phaseTranslationMap: { [key: string]: keyof typeof locales['es']['moonCalendar']['phases'] } = {
    "New Moon": "newMoon",
    "Waxing Crescent": "waxingCrescent",
    "First Quarter": "firstQuarter",
    "Waxing Gibbous": "waxingGibbous",
    "Full Moon": "fullMoon",
    "Waning Gibbous": "waningGibbous",
    "Last Quarter": "lastQuarter",
    "Waning Crescent": "waningCrescent",
};

function MoonDay({ date, displayMonth, ...props }: DayProps & { data?: MoonPhaseData, scheduledTasks: ScheduleItem[] }) {
    const { t, settings } = useSettings();
    const { data, scheduledTasks } = props;
    const isToday = isSameDay(date, new Date());
    const isOutside = date.getMonth() !== displayMonth.getMonth();
    
    const translatedPhase = (phase: string) => {
        const standardPhase = phaseApiMap[phase] || phase;
        if (settings.language === 'es') {
            const key = phaseTranslationMap[standardPhase];
            return key ? t.moonCalendar.phases[key] : standardPhase;
        }
        return standardPhase;
    };

    const tasksForDay = scheduledTasks.filter(task => {
        const taskDate = new Date(task.date);
        const userTimezoneOffset = taskDate.getTimezoneOffset() * 60000;
        const localDate = new Date(taskDate.getTime() + userTimezoneOffset);
        return isSameDay(localDate, date);
    });

    const dayContent = (
         <div className={cn(
            buttonVariants({ variant: 'ghost' }),
            "h-full w-full p-1 rounded-md transition-colors relative group",
            "flex flex-col items-center justify-center text-base sm:text-sm",
            isToday && "bg-accent/50 text-accent-foreground border-accent-foreground/50 border-2",
            isOutside && "text-muted-foreground opacity-50",
            "border border-border/50"
        )}>
            {data && (
                <div className="absolute top-1 right-1">
                    <MoonPhaseIcon illumination={data.Illumination} phase={data.Phase} className="w-4 h-4"/>
                </div>
            )}
             {tasksForDay.length > 0 && (
                <div className="absolute top-1 left-1 text-primary">
                    <CalendarCheck2 className="w-4 h-4" />
                </div>
            )}
            {date.getDate()}
            {data && (
                <div className="absolute bottom-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity text-center px-1">
                    {translatedPhase(data.Phase)}
                </div>
            )}
        </div>
    );

    if (tasksForDay.length > 0) {
        return (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger className="h-full w-full">{dayContent}</TooltipTrigger>
                    <TooltipContent>
                        <p className="font-bold">{t.schedule.title}</p>
                        <ul className="list-disc pl-4">
                            {tasksForDay.map(task => <li key={task.id}>{task.task}</li>)}
                        </ul>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )
    }

    return dayContent;
}

function CalendarSkeleton() {
    return (
        <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 35 }).map((_, i) => (
                <Skeleton key={i} className="h-20 sm:h-24 md:h-28 w-full" />
            ))}
        </div>
    )
}

export function MoonCalendarClient({ initialSchedule }: { initialSchedule: ScheduleItem[] }) {
    const { t, settings } = useSettings();
    const [month, setMonth] = useState(new Date());
    const [moonDataByYear, setMoonDataByYear] = useState<Record<number, Record<string, MoonPhaseData>>>({});
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [loadingYears, setLoadingYears] = useState<Record<number, boolean>>({});
    const [error, setError] = useState<string | null>(null);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

     useEffect(() => {
        if (isMounted) {
            try {
                const storedSchedule = localStorage.getItem('agriValueSchedule');
                const parsedSchedule = storedSchedule ? JSON.parse(storedSchedule) : [];
                 const combinedSchedule = [...initialSchedule];
                const initialIds = new Set(initialSchedule.map(item => item.id));

                for (const storedItem of parsedSchedule) {
                    if (!initialIds.has(storedItem.id)) {
                        combinedSchedule.push(storedItem);
                    }
                }
                
                const finalSchedule = combinedSchedule.map((item: ScheduleItem) => ({
                    ...item,
                    date: new Date(item.date).toISOString().split('T')[0]
                }));
                setSchedule(finalSchedule);

            } catch (err) {
                console.error("Could not load schedule from localStorage", err);
                setSchedule(initialSchedule);
            }
        }
    }, [isMounted, initialSchedule]);

    const fetchMoonDataForYear = useCallback(async (year: number) => {
        setLoadingYears(prev => ({...prev, [year]: true}));
        setError(null);

        try {
            const yearData: Record<string, MoonPhaseData> = {};
            // Fetch month by month to avoid long URLs
            for (let i = 0; i < 12; i++) {
                const currentDate = new Date(year, i, 1);
                const daysInMonth = getDaysInMonth(currentDate);
                const timestamps = [];
                for (let day = 1; day <= daysInMonth; day++) {
                    timestamps.push(Math.floor(new Date(year, i, day).getTime() / 1000));
                }

                const queryParams = timestamps.map(ts => `d[]=${ts}`).join('&');
                const url = `https://api.farmsense.net/v1/moonphases/?${queryParams}`;
                
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error(`${t.moonCalendar.errors.apiError}: ${response.statusText} (${response.status})`);
                }
                const data: MoonPhaseData[] = await response.json();
                
                if (data?.[0]?.Error !== 0) {
                     throw new Error(data?.[0]?.ErrorMsg || t.moonCalendar.errors.unknownApiError);
                }

                data.forEach(phase => {
                     const date = new Date(parseInt(phase.TargetDate) * 1000);
                     const key = date.toISOString().split('T')[0];
                     yearData[key] = phase;
                });
            }
            
            setMoonDataByYear(prev => ({...prev, [year]: yearData }));

        } catch (e: any) {
            console.error("Failed to fetch moon phases:", e);
            setError(e.message || t.moonCalendar.errors.generic);
        } finally {
            setLoadingYears(prev => ({...prev, [year]: false}));
        }
    }, [t.moonCalendar.errors]);

    useEffect(() => {
        if (isMounted) {
            const year = month.getFullYear();
            if (!moonDataByYear[year] && !loadingYears[year]) {
                fetchMoonDataForYear(year);
            }
        }
    }, [month, fetchMoonDataForYear, isMounted, moonDataByYear, loadingYears]);

    const handlePrevMonth = () => {
        setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1));
    };

    const locale = settings.language === 'es' ? es : undefined;
    const localeString = settings.language === 'es' ? 'es-ES' : 'en-US';
    const isLoading = loadingYears[month.getFullYear()] || false;
    const currentYearData = moonDataByYear[month.getFullYear()] || {};

    const scheduledTasksPerDay = useMemo(() => {
        return schedule.reduce((acc, task) => {
            const taskDate = new Date(task.date);
            const userTimezoneOffset = taskDate.getTimezoneOffset() * 60000;
            const localDate = new Date(taskDate.getTime() + userTimezoneOffset);
            const key = localDate.toISOString().split('T')[0];

            if (!acc[key]) {
                acc[key] = [];
            }
            acc[key].push(task);
            return acc;
        }, {} as Record<string, ScheduleItem[]>);
    }, [schedule]);


    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline text-foreground">{t.moonCalendar.title}</h1>
                <p className="text-muted-foreground">{t.moonCalendar.description}</p>
            </div>
            <Card>
                <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <CardTitle>
                        {new Date(month).toLocaleDateString(localeString, {
                            month: 'long',
                            year: 'numeric'
                        })}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" onClick={handlePrevMonth} disabled={isLoading}>
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="icon" onClick={handleNextMonth} disabled={isLoading}>
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading && Object.keys(currentYearData).length === 0 ? (
                        <CalendarSkeleton />
                    ) : error ? (
                         <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>{t.moonCalendar.errors.title}</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    ) : (
                        <DayPicker
                            locale={locale}
                            month={month}
                            onMonthChange={setMonth}
                            mode="single"
                            showOutsideDays
                            fixedWeeks
                            components={{
                                Day: (props) => {
                                    const dateKey = props.date.toISOString().split('T')[0];
                                    return (
                                        <MoonDay 
                                            {...props} 
                                            data={currentYearData[dateKey]}
                                            scheduledTasks={scheduledTasksPerDay[dateKey] || []} 
                                        />
                                    );
                                },
                                IconLeft: () => null,
                                IconRight: () => null,
                            }}
                            className="w-full"
                            classNames={{
                                table: "w-full border-collapse space-y-1",
                                head_row: "flex",
                                head_cell: "text-muted-foreground rounded-md w-full font-normal text-[0.8rem]",
                                row: "flex w-full mt-2",
                                cell: "h-20 sm:h-24 md:h-28 w-full text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                                day_today: "bg-accent text-accent-foreground",
                                day_hidden: "invisible",
                            }}
                        />
                    )}
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>{t.moonCalendar.legendTitle}</CardTitle>
                    <CardDescription>{t.moonCalendar.legendDescription}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {legendPhases(t).map(p => (
                            <div key={p.name} className="flex items-center gap-3">
                                <MoonPhaseIcon illumination={p.illumination} phase={p.phaseName} className="w-8 h-8"/>
                                <span className="text-sm font-medium">{p.name}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
