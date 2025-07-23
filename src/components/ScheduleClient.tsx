"use client";

import { useSettings } from "@/contexts/SettingsContext";
import { type ScheduleItem, ICONS } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const categoryColors: { [key: string]: string } = {
    Planting: "bg-green-100 text-green-800 border-green-200",
    Maintenance: "bg-blue-100 text-blue-800 border-blue-200",
    Harvest: "bg-yellow-100 text-yellow-800 border-yellow-200",
    Planning: "bg-purple-100 text-purple-800 border-purple-200",
};

export function ScheduleClient({ schedule }: { schedule: ScheduleItem[] }) {
    const { t, settings } = useSettings();

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString(settings.language, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline text-foreground">{t.schedule.title}</h1>
                <p className="text-muted-foreground">{t.schedule.description}</p>
            </div>
            <div className="space-y-4">
                {schedule.map((item) => {
                    const Icon = ICONS[item.icon];
                    return (
                        <Card key={item.id}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <Badge className={`${categoryColors[item.category] || 'bg-gray-100 text-gray-800'}`}>{t.schedule.categories[item.category.toLowerCase() as keyof typeof t.schedule.categories] || item.category}</Badge>
                                        <CardTitle className="mt-2">{item.task}</CardTitle>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        {Icon && <Icon className="w-5 h-5" />}
                                        <span>{t.goods[item.cropId as keyof typeof t.goods]}</span>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">{formatDate(item.date)}</p>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    );
}
