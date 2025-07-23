"use client";

import React, { useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';

const MOON_CYCLE = 29.530588853;

// More accurate reference date for a known new moon
// January 6, 2000, 18:14 UTC
const KNOWN_NEW_MOON = new Date('2000-01-06T18:14:00Z');

function getJulianDate(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

function getMoonPhase(date: Date): number {
  const julianDate = getJulianDate(date);
  const knownNewMoonJulian = getJulianDate(KNOWN_NEW_MOON);
  const daysSinceNewMoon = julianDate - knownNewMoonJulian;
  const phase = (daysSinceNewMoon % MOON_CYCLE) / MOON_CYCLE;
  return phase; // 0 = New Moon, 0.5 = Full Moon
}

function MoonPhaseIcon({ phase, className }: { phase: number, className?: string }) {
    const size = className || "w-6 h-6";
    // phase: 0=new, 0.25=first quarter, 0.5=full, 0.75=last quarter
    const rotation = phase * 360;

    return (
        <div className={`${size} rounded-full overflow-hidden bg-gray-400 relative flex items-center justify-center`}>
            <div className='absolute inset-0 bg-yellow-300' />
            <div 
                className="absolute inset-0 bg-gray-700"
                style={{
                    transform: `rotateY(${rotation}deg)`
                }}
            />
        </div>
    );
}

const phaseNames = (t: any) => [
  t.moonCalendar.phases.newMoon,       // 0
  t.moonCalendar.phases.waxingCrescent, // 1
  t.moonCalendar.phases.firstQuarter,   // 2
  t.moonCalendar.phases.waxingGibbous,  // 3
  t.moonCalendar.phases.fullMoon,       // 4
  t.moonCalendar.phases.waningGibbous,  // 5
  t.moonCalendar.phases.lastQuarter,    // 6
  t.moonCalendar.phases.waningCrescent  // 7
];

function getPhaseName(phase: number, t: any): string {
    const phaseIndex = Math.floor(phase * 8 + 0.5) % 8;
    return phaseNames(t)[phaseIndex];
}

const legendPhases = (t: any) => [
    { name: t.moonCalendar.phases.newMoon, phase: 0 },
    { name: t.moonCalendar.phases.firstQuarter, phase: 0.25 },
    { name: t.moonCalendar.phases.fullMoon, phase: 0.5 },
    { name: t.moonCalendar.phases.lastQuarter, phase: 0.75 },
];

function MoonDay(props: { date: Date }) {
    const phase = getMoonPhase(props.date);
    const { t } = useSettings();
    return (
        <div className="flex flex-col items-center justify-center h-full w-full relative group">
            <div className="absolute top-0 right-0">
                <MoonPhaseIcon phase={phase} className="w-4 h-4"/>
            </div>
            {props.date.getDate()}
            <div className="absolute bottom-0 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                {getPhaseName(phase, t)}
            </div>
        </div>
    )
}

export function MoonCalendarClient() {
    const { t, settings } = useSettings();
    const [month, setMonth] = useState(new Date());

    const handlePrevMonth = () => {
        setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1));
    };

    const locale = settings.language === 'es' ? 'es' : 'en-US';

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline text-foreground">{t.moonCalendar.title}</h1>
                <p className="text-muted-foreground">{t.moonCalendar.description}</p>
            </div>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>
                        {new Date(month).toLocaleDateString(locale, {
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
                        month={month}
                        onMonthChange={setMonth}
                        mode="single"
                        showOutsideDays
                        fixedWeeks
                        components={{
                            Day: ({ date }) => <MoonDay date={date} />,
                            IconLeft: () => null,
                            IconRight: () => null,
                        }}
                        className="w-full"
                        classNames={{
                            table: "w-full border-collapse space-y-1",
                            head_row: "flex",
                            head_cell: "text-muted-foreground rounded-md w-full font-normal text-[0.8rem]",
                            row: "flex w-full mt-2",
                            cell: "h-20 w-full text-center text-sm p-0 relative [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
                            day: "h-full w-full p-1",
                            day_today: "bg-accent text-accent-foreground",
                            day_outside: "text-muted-foreground opacity-50",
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
                            <div key={p.name} className="flex items-center gap-2">
                                <MoonPhaseIcon phase={p.phase} className="w-8 h-8"/>
                                <span className="text-sm font-medium">{p.name}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
