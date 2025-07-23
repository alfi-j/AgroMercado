"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSettings } from "@/contexts/SettingsContext";
import { type ScheduleItem, ICONS, getAgroGoods } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Edit, Trash2, PlusCircle } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const categoryColors: { [key: string]: string } = {
    Planting: "bg-green-100 text-green-800 border-green-200",
    Maintenance: "bg-blue-100 text-blue-800 border-blue-200",
    Harvest: "bg-yellow-100 text-yellow-800 border-yellow-200",
    Planning: "bg-purple-100 text-purple-800 border-purple-200",
};

const scheduleSchema = z.object({
    id: z.string().optional(),
    task: z.string().min(3, "Task description must be at least 3 characters long."),
    category: z.enum(['Planting', 'Maintenance', 'Harvest', 'Planning']),
    cropId: z.string(),
    date: z.date(),
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

const defaultFormValues = {
    task: "",
    category: "Maintenance" as const,
    cropId: "maize",
    date: new Date(),
};

export function ScheduleClient({ schedule: initialSchedule }: { schedule: ScheduleItem[] }) {
    const { t, settings } = useSettings();
    const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
    const [isMounted, setIsMounted] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const form = useForm<ScheduleFormValues>({
        resolver: zodResolver(scheduleSchema),
        defaultValues: defaultFormValues,
    });

    useEffect(() => {
        setIsMounted(true);
        try {
            const storedSchedule = localStorage.getItem('agriValueSchedule');
            if (storedSchedule) {
                setSchedule(JSON.parse(storedSchedule));
            } else {
                setSchedule(initialSchedule);
            }
        } catch (error) {
            console.error("Could not load schedule from localStorage", error);
            setSchedule(initialSchedule);
        }
    }, [initialSchedule]);

    useEffect(() => {
        if (isMounted) {
            try {
                localStorage.setItem('agriValueSchedule', JSON.stringify(schedule));
            } catch (error) {
                console.error("Could not save schedule to localStorage", error);
            }
        }
    }, [schedule, isMounted]);

    const onSubmit = (data: ScheduleFormValues) => {
        const agroGood = getAgroGoods().find(g => g.id === data.cropId);
        if (!agroGood) return;

        const newOrUpdatedItem: ScheduleItem = {
            id: data.id || new Date().toISOString(),
            task: data.task,
            category: data.category,
            cropId: data.cropId,
            icon: agroGood.icon,
            date: format(data.date, 'yyyy-MM-dd'),
        };

        if (data.id) {
            // Update existing item
            setSchedule(schedule.map(item => item.id === data.id ? newOrUpdatedItem : item));
        } else {
            // Add new item
            setSchedule([...schedule, newOrUpdatedItem].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
        }
        form.reset(defaultFormValues);
        setIsDialogOpen(false);
    };

    const handleEdit = (item: ScheduleItem) => {
        form.reset({
            id: item.id,
            task: item.task,
            category: item.category,
            cropId: item.cropId,
            date: new Date(item.date),
        });
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        setSchedule(schedule.filter(item => item.id !== id));
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString(settings.language, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    if (!isMounted) {
        return null; // Or a loading spinner
    }

    const agroGoods = getAgroGoods();
    const categories = Object.keys(t.schedule.categories) as (keyof typeof t.schedule.categories)[];


    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline text-foreground">{t.schedule.title}</h1>
                    <p className="text-muted-foreground">{t.schedule.description}</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) form.reset(defaultFormValues);
                }}>
                    <DialogTrigger asChild>
                        <Button onClick={() => {
                            form.reset(defaultFormValues);
                            setIsDialogOpen(true);
                        }}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            {t.schedule.addTask}
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{form.getValues('id') ? t.schedule.editTask : t.schedule.addTask}</DialogTitle>
                        </DialogHeader>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="task"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t.schedule.form.task.label}</FormLabel>
                                            <FormControl>
                                                <Input placeholder={t.schedule.form.task.placeholder} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="category"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t.schedule.form.category.label}</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={t.schedule.form.category.placeholder} />
                                                    </SelectTrigger>
                                                </FormControl>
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
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="cropId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t.schedule.form.crop.label}</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder={t.schedule.form.crop.placeholder} />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {agroGoods.map(good => (
                                                        <SelectItem key={good.id} value={good.id}>
                                                            {t.goods[good.id as keyof typeof t.goods] || good.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                </div>
                                 <FormField
                                    control={form.control}
                                    name="date"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                            <FormLabel>{t.schedule.form.date.label}</FormLabel>
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant={"outline"}
                                                            className={cn(
                                                                "w-full pl-3 text-left font-normal",
                                                                !field.value && "text-muted-foreground"
                                                            )}
                                                        >
                                                            {field.value ? (
                                                                format(field.value, "PPP")
                                                            ) : (
                                                                <span>{t.schedule.form.date.placeholder}</span>
                                                            )}
                                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                        </Button>
                                                    </FormControl>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0" align="start">
                                                    <Calendar
                                                        mode="single"
                                                        selected={field.value}
                                                        onSelect={field.onChange}
                                                        initialFocus
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button type="button" variant="ghost">{t.schedule.form.cancel}</Button>
                                    </DialogClose>
                                    <Button type="submit">{t.schedule.form.save}</Button>
                                </DialogFooter>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
            <div className="space-y-4">
                 {schedule.length > 0 ? schedule.map((item) => {
                    const Icon = ICONS[item.icon];
                    return (
                        <Card key={item.id}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <Badge className={`${categoryColors[item.category] || 'bg-gray-100 text-gray-800'}`}>{t.schedule.categories[item.category.toLowerCase() as keyof typeof t.schedule.categories] || item.category}</Badge>
                                        <CardTitle className="mt-2 text-lg">{item.task}</CardTitle>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        {Icon && <Icon className="w-5 h-5" />}
                                        <span>{t.goods[item.cropId as keyof typeof t.goods]}</span>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm font-medium text-muted-foreground">{formatDate(item.date)}</p>
                            </CardContent>
                             <CardFooter className="flex justify-end gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleEdit(item)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    {t.schedule.editTask}
                                </Button>
                                <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}>
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    {t.schedule.deleteTask}
                                </Button>
                            </CardFooter>
                        </Card>
                    )
                }) : (
                     <Card className="text-center p-8">
                        <CardTitle>{t.schedule.noTasks.title}</CardTitle>
                        <CardContent className="pt-4">
                           <p>{t.schedule.noTasks.description}</p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
