

"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { DayPicker, type DayProps } from 'react-day-picker';
import { isSameDay, getDaysInMonth, startOfMonth } from 'date-fns';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, CalendarCheck2, Percent } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import { cn } from '@/lib/utils';
import { buttonVariants } from './ui/button';
import { type ScheduleItem } from '@/lib/data';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { locales } from '@/lib/locales';
import { es } from 'date-fns/locale';
import { getMoonPhase, type MoonPhase } from '@/lib/moon';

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
    const size = className ? parseInt(className.match(/w-(\d+)/)?.[1] || '6', 10) * 4 : 24; // convert tailwind width to pixels
    const r = size / 2 - 1; // radius
    
    // Determine which side is lit based on the phase
    const isWaning = phase.includes('Waning') || phase === 'Last Quarter';
    const isFullOrNew = phase === 'Full Moon' || phase === 'New Moon';

    // Simplified illumination calculation for visualization
    // illumination: 0 -> New, 0.25 -> First Q, 0.5 -> Full, 0.75 -> Last Q
    // We map this to a value from -1 to 1 for our ellipse calculation
    let phaseValue = (illumination - 0.5) * 2;
    if (phase === 'First Quarter' || phase === 'Last Quarter') {
        phaseValue = 0;
    }
     if (phase === 'New Moon') {
        phaseValue = -1;
    }
     if (phase === 'Full Moon') {
        phaseValue = 1;
    }

    const rx = Math.abs(phaseValue * r);

    const litSideColor = '#fde047'; // yellow-400
    const darkSideColor = '#4b5563'; // gray-600

    return (
        <div title={phase} className={cn("relative rounded-full", className)} style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rounded-full bg-transparent">
                 <defs>
                    <clipPath id="moon-clip">
                        <circle cx={size/2} cy={size/2} r={r} />
                    </clipPath>
                </defs>
                <g clipPath="url(#moon-clip)">
                    {/* Dark side of the moon */}
                    <circle cx={size/2} cy={size/2} r={r} fill={darkSideColor} />

                    {/* Lit side of the moon */}
                    <ellipse
                        cx={size/2}
                        cy={size/2}
                        rx={r}
                        ry={r}
                        fill={litSideColor}
                        transform={`rotate(${isWaning ? 180 : 0} ${size/2} ${size/2})`}
                    />
                    <ellipse
                        cx={size/2}
                        cy={size/2}
                        rx={rx}
                        ry={r}
                        fill={isWaning ? litSideColor : darkSideColor}
                         transform={`rotate(${isWaning ? 180 : 0} ${size/2} ${size/2})`}
                    />
                </g>
                <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1" />
            </svg>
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

const phaseInsightMap: { [key: string]: keyof typeof locales['en']['moonCalendar']['insights']['default'] } = {
    "New Moon": "newMoon",
    "Waxing Crescent": "waxingCrescent",
    "First Quarter": "firstQuarter",
    "Waxing Gibbous": "waxingGibbous",
    "Full Moon": "fullMoon",
    "Waning Gibbous": "waningGibbous",
    "Last Quarter": "lastQuarter",
    "Waning Crescent": "waningCrescent",
};


function MoonDay({ date, displayMonth, ...props }: DayProps & { data?: MoonData, scheduledTasks: ScheduleItem[] }) {
    const { t, settings } = useSettings();
    const { data } = props;
    const isToday = isSameDay(date, new Date());
    const isOutside = date.getMonth() !== displayMonth.getMonth();
    
    const translatedPhase = (phase: string) => {
        if (settings.language === 'es') {
            const key = phaseTranslationMap[phase];
            return key ? t.moonCalendar.phases[key] : phase;
        }
        return phase;
    };

    const tasksForDay = props.scheduledTasks.filter(task => {
        const taskDate = new Date(task.date);
        const userTimezoneOffset = taskDate.getTimezoneOffset() * 60000;
        const localDate = new Date(taskDate.getTime() + userTimezoneOffset);
        return isSameDay(localDate, date);
    });
    
    const insight = useMemo(() => {
        if (!data || isOutside) return null;
        
        const countryInsights = t.moonCalendar.insights[settings.country.code as keyof typeof t.moonCalendar.insights] || t.moonCalendar.insights.default;
        const insightKey = phaseInsightMap[data.phase];

        return insightKey ? countryInsights[insightKey] : null;

    }, [data, isOutside, t, settings.country.code]);


    const dayContent = (
         <div className={cn(
            buttonVariants({ variant: 'ghost' }),
            "h-full w-full p-1 rounded-md transition-colors relative group",
            "flex flex-col items-center justify-start text-base sm:text-sm",
            isToday && "bg-accent/50 text-accent-foreground border-accent-foreground/50 border-2",
            isOutside && "text-muted-foreground opacity-50",
            "border border-border/50"
        )}>
             <div className="flex justify-between w-full items-start">
                 {tasksForDay.length > 0 ? (
                    <div className="text-primary">
                        <CalendarCheck2 className="w-4 h-4" />
                    </div>
                 ) : <div></div>}
                {data && (
                    <MoonPhaseIcon illumination={data.illumination} phase={data.phase} className="w-6 h-6"/>
                )}
            </div>
            <div className="flex-grow flex items-center justify-center pb-2">
                {date.getDate()}
            </div>
        </div>
    );
    
    const popoverContent = useMemo(() => {
        if (!data) return null;

        const content = [];

        const illuminationPercent = (data.illumination * 100).toFixed(1);
        content.push(
             <div key="phase-info" className="flex items-center gap-3">
                 <MoonPhaseIcon illumination={data.illumination} phase={data.phase} className="w-10 h-10"/>
                 <div>
                    <p className="font-bold">{translatedPhase(data.phase)}</p>
                    <p className="text-sm flex items-center gap-1 text-muted-foreground">
                        <Percent className="w-3 h-3" />
                        {illuminationPercent}% {t.moonCalendar.illumination}
                    </p>
                 </div>
            </div>
        );


        if (insight) {
             content.push(<hr key="divider-insight" className="my-2" />);
            content.push(
                <div key="insight">
                    <p className="font-bold">{t.moonCalendar.growingInsight}</p>
                    <p className="text-sm">{insight}</p>
                </div>
            )
        }

        if (tasksForDay.length > 0) {
            content.push(<hr key="divider-tasks" className="my-2" />);
            content.push(
                <div key="tasks">
                    <p className="font-bold">{t.schedule.title}</p>
                    <ul className="list-disc pl-4 text-sm mt-1 space-y-1">
                        {tasksForDay.map(task => <li key={task.id}>{task.task}</li>)}
                    </ul>
                </div>
            );
        }

        
        return content.length > 0 ? content : null;

    }, [data, tasksForDay, insight, t, settings.language]);


    if (popoverContent && !isOutside) {
        return (
            <Popover>
                <PopoverTrigger asChild>
                    {dayContent}
                </PopoverTrigger>
                <PopoverContent className="w-60 sm:w-80">
                    <div className="space-y-2">
                        {popoverContent}
                    </div>
                </PopoverContent>
            </Popover>
        )
    }

    return dayContent;
}


export function MoonCalendarClient({ initialSchedule }: { initialSchedule: ScheduleItem[] }) {
    const { t, settings } = useSettings();
    const [month, setMonth] = useState(startOfMonth(new Date()));
    const [moonDataForMonth, setMoonDataForMonth] = useState<MoonData[]>([]);
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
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
                                return (
                                    <MoonDay 
                                        {...props} 
                                        data={dayData}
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
                            cell: "h-24 sm:h-28 md:h-32 w-full text-center text-sm p-0 relative first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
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
