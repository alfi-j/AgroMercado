
"use client";

import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSettings } from "@/contexts/SettingsContext";
import { type ScheduleItem, ICONS, getAgroGoods } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Edit, Trash2, PlusCircle, Calendar as CalendarIconGroup, Package, Briefcase } from "lucide-react";
import { format } from "date-fns";
import { es } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import { Textarea } from "./ui/textarea";

const categoryColors: { [key: string]: string } = {
    Planting: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-700",
    Maintenance: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-700",
    Harvest: "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-200 dark:border-yellow-700",
    Planning: "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/50 dark:text-purple-200 dark:border-purple-700",
};

const scheduleSchema = z.object({
    id: z.string().optional(),
    task: z.string().min(3, "Task description must be at least 3 characters long."),
    category: z.enum(['Planting', 'Maintenance', 'Harvest', 'Planning']),
    cropId: z.string(),
    date: z.date(),
    productsUsed: z.string().optional(),
    workDays: z.coerce.number().optional(),
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

const defaultFormValues: ScheduleFormValues = {
    task: "",
    category: "Maintenance" as const,
    cropId: "maize",
    date: new Date(),
    productsUsed: "",
    workDays: undefined,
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

    const sortSchedule = (items: ScheduleItem[]) => {
        return items.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }

    useEffect(() => {
        setIsMounted(true);
        try {
            const storedSchedule = localStorage.getItem('agriValueSchedule');
            if (storedSchedule) {
                setSchedule(sortSchedule(JSON.parse(storedSchedule)));
            } else {
                setSchedule(sortSchedule(initialSchedule));
            }
        } catch (error) {
            console.error("Could not load schedule from localStorage", error);
            setSchedule(sortSchedule(initialSchedule));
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

        const date = new Date(data.date);
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const localDate = new Date(date.getTime() - userTimezoneOffset);

        const newOrUpdatedItem: ScheduleItem = {
            id: data.id || new Date().toISOString(),
            task: data.task,
            category: data.category,
            cropId: data.cropId,
            icon: agroGood.icon,
            date: localDate.toISOString().split('T')[0],
            productsUsed: data.productsUsed,
            workDays: data.workDays,
        };

        if (data.id) {
            setSchedule(sortSchedule(schedule.map(item => item.id === data.id ? newOrUpdatedItem : item)));
        } else {
            setSchedule(sortSchedule([...schedule, newOrUpdatedItem]));
        }
        form.reset({ ...defaultFormValues, task: '', workDays: undefined });
        setIsDialogOpen(false);
    };

    const handleEdit = (item: ScheduleItem) => {
        const date = new Date(item.date);
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const localDate = new Date(date.getTime() + userTimezoneOffset);

        form.reset({
            id: item.id,
            task: item.task,
            category: item.category,
            cropId: item.cropId,
            date: localDate,
            productsUsed: item.productsUsed,
            workDays: item.workDays,
        });
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        setSchedule(schedule.filter(item => item.id !== id));
    };

    const groupedSchedule = useMemo(() => {
        return schedule.reduce((acc, item) => {
            const date = item.date;
            if (!acc[date]) {
                acc[date] = [];
            }
            acc[date].push(item);
            return acc;
        }, {} as Record<string, ScheduleItem[]>);
    }, [schedule]);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        // Ensure date is treated as local time by adjusting for timezone offset
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        const localDate = new Date(date.getTime() + userTimezoneOffset);

        return localDate.toLocaleDateString(settings.language === 'es' ? 'es-ES' : 'en-US', {
            weekday: 'long',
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
                    if (!open) form.reset({ ...defaultFormValues, task: '', workDays: undefined });
                }}>
                    <DialogTrigger asChild>
                        <Button onClick={() => {
                            form.reset({ ...defaultFormValues, task: '', workDays: undefined });
                            setIsDialogOpen(true);
                        }}>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            {t.schedule.addTask}
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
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
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                                                                format(field.value, "PPP", { locale: settings.language === 'es' ? es : undefined })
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
                                                        locale={settings.language === 'es' ? es : undefined}
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="productsUsed"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t.schedule.form.products.label}</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder={t.schedule.form.products.placeholder} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="workDays"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t.schedule.form.workDays.label}</FormLabel>
                                            <FormControl>
                                                <Input type="number" step="0.1" placeholder={t.schedule.form.workDays.placeholder} {...field} onChange={event => field.onChange(event.target.value === '' ? undefined : +event.target.value)} />
                                            </FormControl>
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
            <div className="space-y-8">
                 {schedule.length > 0 ? Object.keys(groupedSchedule).map(date => (
                     <div key={date} className="relative">
                        <div className="sticky top-16 z-10 bg-background py-2">
                             <h2 className="text-lg font-semibold text-primary font-headline tracking-tight">
                                {formatDate(date)}
                             </h2>
                             <hr className="my-2 border-border" />
                        </div>
                        <div className="space-y-4">
                            {groupedSchedule[date].map(item => {
                                const Icon = ICONS[item.icon];
                                return (
                                    <Card key={item.id} className="ml-0 sm:ml-2">
                                        <CardHeader>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <Badge className={cn(categoryColors[item.category] || 'bg-gray-100 text-gray-800')}>{t.schedule.categories[item.category.toLowerCase() as keyof typeof t.schedule.categories] || item.category}</Badge>
                                                    <CardTitle className="mt-2 text-lg">{item.task}</CardTitle>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    {Icon && <Icon className="w-5 h-5" />}
                                                    <span>{t.goods[item.cropId as keyof typeof t.goods]}</span>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-3">
                                                {item.productsUsed && (
                                                    <div className="flex items-start gap-3">
                                                        <Package className="w-5 h-5 mt-1 text-muted-foreground" />
                                                        <div>
                                                            <p className="text-sm font-semibold">{t.schedule.taskDetails.productsUsed}</p>
                                                            <p className="text-sm text-muted-foreground">{item.productsUsed}</p>
                                                        </div>
                                                    </div>
                                                )}
                                                {item.workDays !== undefined && (
                                                     <div className="flex items-start gap-3">
                                                        <Briefcase className="w-5 h-5 mt-1 text-muted-foreground" />
                                                        <div>
                                                            <p className="text-sm font-semibold">{t.schedule.taskDetails.workDays}</p>
                                                            <p className="text-sm text-muted-foreground">{item.workDays}</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                         <CardFooter className="flex flex-col sm:flex-row sm:justify-end gap-2">
                                            <Button variant="outline" size="sm" onClick={() => handleEdit(item)} className="w-full sm:w-auto">
                                                <Edit className="mr-2 h-4 w-4" />
                                                {t.schedule.editTask}
                                            </Button>
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="destructive" size="sm" className="w-full sm:w-auto">
                                                        <Trash2 className="mr-2 h-4 w-4" />
                                                        {t.schedule.deleteTask}
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>{t.schedule.deleteConfirmation.title}</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            {t.schedule.deleteConfirmation.description}
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>{t.schedule.deleteConfirmation.cancel}</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDelete(item.id)}>{t.schedule.deleteConfirmation.confirm}</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </CardFooter>
                                    </Card>
                                )
                            })}
                        </div>
                     </div>
                 )) : (
                     <Card className="text-center p-8 border-dashed">
                         <div className="flex flex-col items-center gap-4">
                            <CalendarIconGroup className="w-16 h-16 text-muted-foreground" />
                            <CardTitle>{t.schedule.noTasks.title}</CardTitle>
                            <CardContent className="pt-0">
                               <p>{t.schedule.noTasks.description}</p>
                            </CardContent>
                         </div>
                    </Card>
                )}
            </div>
        </div>
    );
}
