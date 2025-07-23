

"use client";

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { DayPicker, type DayProps } from 'react-day-picker';
import { isSameDay, getDaysInMonth, startOfMonth } from 'date-fns';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, CalendarCheck2 } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import { cn } from '@/lib/utils';
import { buttonVariants } from './ui/button';
import { type ScheduleItem } from '@/lib/data';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { locales } from '@/lib/locales';
import { es } from 'date-fns/locale';
import { getMoonPhase, type MoonPhase } from '@/lib/moon';
import { getMoonInsight } from '@/ai/flows/get-moon-insight-flow';

interface MoonData {
    day: number;
    phase: MoonPhase;
    illumination: number;
}

const legendPhases = (t: any) => [
    { name: t.moonCalendar.phases.newMoon, illumination: 0.01, phase: 'New Moon' },
    { name: t.moonCalendar.phases.firstQuarter, illumination: 0.5, phase: 'First Quarter' },
    { name: t.moonCalendar.phases.fullMoon, illumination: 1, phase: 'Full Moon' },
    { name: t.moonCalendar.phases.lastQuarter, illumination: 0.5, phase: 'Last Quarter' },
];

function MoonPhaseIcon({ illumination, phase, className }: { illumination: number, phase: string, className?: string }) {
    const size = className || "w-6 h-6";
    
    const isWaning = phase.toLowerCase().includes('waning');
    
    const darkPercentage = isWaning ? (1 - illumination) * 100 : illumination * 100;
    
    const gradient = `linear-gradient(90deg, #1f2937 0%, #1f2937 ${50 - darkPercentage/2}%, #fde047 ${50 - darkPercentage/2}%, #fde047 ${50 + darkPercentage/2}%, #1f2937 ${50 + darkPercentage/2}%, #1f2937 100%)`;
    const waningGradient = `linear-gradient(90deg, #fde047 0%, #fde047 ${50 - darkPercentage/2}%, #1f2937 ${50 - darkPercentage/2}%, #1f2937 ${50 + darkPercentage/2}%, #fde047 ${50 + darkPercentage/2}%, #fde047 100%)`;

    return (
        <div 
            title={phase}
            className={`${size} rounded-full overflow-hidden bg-gray-400 relative flex items-center justify-center border-2 border-slate-600`}
            style={{ 
                background: isWaning ? waningGradient : gradient,
             }}
        >
        </div>
    );
}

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

function MoonDay({ date, displayMonth, ...props }: DayProps & { data?: MoonData, scheduledTasks: ScheduleItem[], insight?: string }) {
    const { t, settings } = useSettings();
    const { data, scheduledTasks, insight } = props;
    const isToday = isSameDay(date, new Date());
    const isOutside = date.getMonth() !== displayMonth.getMonth();
    
    const translatedPhase = (phase: string) => {
        if (settings.language === 'es') {
            const key = phaseTranslationMap[phase];
            return key ? t.moonCalendar.phases[key] : phase;
        }
        return phase;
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
                    <MoonPhaseIcon illumination={data.illumination} phase={data.phase} className="w-4 h-4"/>
                </div>
            )}
             {tasksForDay.length > 0 && (
                <div className="absolute top-1 left-1 text-primary">
                    <CalendarCheck2 className="w-4 h-4" />
                </div>
            )}
            {date.getDate()}
            {data && !isOutside && (
                <div className="absolute bottom-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity text-center px-1">
                    {translatedPhase(data.phase)}
                </div>
            )}
        </div>
    );
    
    const tooltipContent = useMemo(() => {
        const content = [];
        if (tasksForDay.length > 0) {
            content.push(
                <div key="tasks">
                    <p className="font-bold">{t.schedule.title}</p>
                    <ul className="list-disc pl-4">
                        {tasksForDay.map(task => <li key={task.id}>{task.task}</li>)}
                    </ul>
                </div>
            );
        }
        if (insight && !isOutside) {
            if (content.length > 0) {
                 content.push(<hr key="divider" className="my-2" />);
            }
            content.push(
                <div key="insight">
                    <p className="font-bold">{t.moonCalendar.growingInsight}</p>
                    <p>{insight}</p>
                </div>
            )
        }
        return content.length > 0 ? content : null;

    }, [tasksForDay, insight, isOutside, t]);


    if (tooltipContent) {
        return (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger className="h-full w-full">{dayContent}</TooltipTrigger>
                    <TooltipContent>
                        {tooltipContent}
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )
    }

    return dayContent;
}


export function MoonCalendarClient({ initialSchedule }: { initialSchedule: ScheduleItem[] }) {
    const { t, settings } = useSettings();
    const [month, setMonth] = useState(startOfMonth(new Date()));
    const [moonDataForMonth, setMoonDataForMonth] = useState<MoonData[]>([]);
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [insights, setInsights] = useState<Record<string, string>>({});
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

    useEffect(() => {
        const year = month.getFullYear();
        const monthIndex = month.getMonth();
        const daysInMonthCount = getDaysInMonth(month);
        const monthData: MoonData[] = [];

        for (let day = 1; day <= daysInMonthCount; day++) {
            const date = new Date(year, monthIndex, day);
            const phaseInfo = getMoonPhase(date, settings.country.utcOffset);
            monthData.push({
                day: day,
                phase: phaseInfo.phase,
                illumination: phaseInfo.illumination
            });
        }
        setMoonDataForMonth(monthData);

    }, [month, settings.country.utcOffset]);
    
    const fetchInsights = useCallback(async (phases: string[], language: string) => {
        const newInsights: Record<string, string> = {};
        const phasesToFetch = phases.filter(phase => !insights[phase]);

        if (phasesToFetch.length > 0) {
            try {
                 const insightPromises = phasesToFetch.map(phase => getMoonInsight({ phase, language }));
                 const results = await Promise.all(insightPromises);
                 phasesToFetch.forEach((phase, index) => {
                     newInsights[phase] = results[index].insight;
                 });

                setInsights(prev => ({ ...prev, ...newInsights }));
            } catch(e) {
                console.error("Failed to fetch moon insights", e);
            }
        }
    }, [insights]);


    useEffect(() => {
        if(moonDataForMonth.length > 0) {
            const uniquePhases = [...new Set(moonDataForMonth.map(d => d.phase))];
            fetchInsights(uniquePhases, settings.language);
        }
    }, [moonDataForMonth, settings.language, fetchInsights]);


    const handlePrevMonth = () => {
        setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1));
    };

    const locale = settings.language === 'es' ? es : undefined;
    const localeString = settings.language === 'es' ? 'es-ES' : 'en-US';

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

    const moonDataByDate = useMemo(() => {
        return moonDataForMonth.reduce((acc, data) => {
            const date = new Date(month.getFullYear(), month.getMonth(), data.day);
            const key = date.toISOString().split('T')[0];
            acc[key] = data;
            return acc;
        }, {} as Record<string, MoonData>);
    }, [moonDataForMonth, month]);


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
                        <Button variant="outline" size="icon" onClick={handlePrevMonth}>
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button variant="outline" size="icon" onClick={handleNextMonth}>
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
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
                                const dayData = moonDataByDate[dateKey];
                                const insight = dayData ? insights[dayData.phase] : undefined;
                                return (
                                    <MoonDay 
                                        {...props} 
                                        data={dayData}
                                        scheduledTasks={scheduledTasksPerDay[dateKey] || []} 
                                        insight={insight}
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
                                <MoonPhaseIcon illumination={p.illumination} phase={p.phase} className="w-8 h-8"/>
                                <span className="text-sm font-medium">{p.name}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
