
"use client";

import { useState, useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import { type Product, ICONS, getAgroGoodById } from "@/lib/data";
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FaPen, FaTrash, FaPlusCircle, FaShoppingCart } from "react-icons/fa";
import { CgSpinner } from "react-icons/cg";
import { cn } from "@/lib/utils";
import { Textarea } from "./ui/textarea";
import Image from "next/image";
import { GiTomato } from "react-icons/gi";

const productSchema = z.object({
    id: z.string().optional(),
    title: z.string().min(3, "Title must be at least 3 characters long."),
    description: z.string().min(10, "Description must be at least 10 characters long."),
    category: z.enum(['grain', 'fruit', 'vegetable', 'livestock', 'other']),
    price: z.coerce.number().min(0.01, "Price must be greater than 0."),
    unit: z.string().min(1, "Unit is required."),
    quantity: z.coerce.number().int().min(0, "Quantity cannot be negative."),
    location: z.string().min(2, "Location is required."),
    status: z.enum(['available', 'unavailable']),
});

type ProductFormValues = z.infer<typeof productSchema>;

export function MyListingsClient({ initialProducts }: { initialProducts: Product[] }) {
    const { t, formatCurrency } = useSettings();
    const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
    const router = useRouter();

    const [products, setProducts] = useState<Product[]>([]);
    const [isMounted, setIsMounted] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
    });

    useEffect(() => {
        setIsMounted(true);
        try {
            const storedProducts = localStorage.getItem('agroMarketProducts');
            if (storedProducts) {
                setProducts(JSON.parse(storedProducts));
            } else {
                setProducts(initialProducts);
            }
        } catch (error) {
            console.error("Could not load products from localStorage", error);
            setProducts(initialProducts);
        }
    }, [initialProducts]);

    useEffect(() => {
        if (isMounted) {
            try {
                localStorage.setItem('agroMarketProducts', JSON.stringify(products));
            } catch (error) {
                console.error("Could not save products to localStorage", error);
            }
        }
    }, [products, isMounted]);

    useEffect(() => {
        if (!isAuthLoading && (!isAuthenticated || user?.role !== 'farmer')) {
            router.push('/login');
        }
    }, [user, isAuthenticated, isAuthLoading, router]);

    const farmerProducts = useMemo(() => {
        return products.filter(p => p.ownerId === user?.id);
    }, [products, user]);

    const onSubmit = (data: ProductFormValues) => {
        if (!user) return;

        const newOrUpdatedProduct: Product = {
            id: data.id || `prod_${new Date().getTime()}`,
            ownerId: user.id,
            title: data.title,
            description: data.description,
            category: data.category,
            price: data.price,
            unit: data.unit,
            quantity: data.quantity,
            location: data.location,
            images: [`https://placehold.co/600x400.png?text=${encodeURIComponent(data.title)}`],
            status: data.status,
            createdAt: data.id ? products.find(p=>p.id === data.id)!.createdAt : new Date().toISOString(),
        };

        if (data.id) {
            setProducts(products.map(item => item.id === data.id ? newOrUpdatedProduct : item));
        } else {
            setProducts([...products, newOrUpdatedProduct]);
        }
        form.reset();
        setIsDialogOpen(false);
    };

    const handleEdit = (product: Product) => {
        form.reset(product);
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        setProducts(products.filter(item => item.id !== id));
    };

    if (isAuthLoading || !user || user.role !== 'farmer') {
        // You can show a loading spinner or a message here
        return (
             <div className="flex items-center justify-center h-64">
                <CgSpinner className="w-8 h-8 animate-spin" />
            </div>
        );
    }
    
    const categories = ['grain', 'fruit', 'vegetable', 'livestock', 'other'] as const;

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-headline text-foreground">{t.myListings.title}</h1>
                    <p className="text-muted-foreground">{t.myListings.description}</p>
                </div>
                 <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open);
                    if (!open) form.reset();
                }}>
                    <DialogTrigger asChild>
                        <Button onClick={() => {
                            form.reset({
                                status: 'available',
                                location: user.location || '',
                            });
                            setIsDialogOpen(true);
                        }}>
                            <FaPlusCircle className="mr-2 h-4 w-4" />
                            {t.myListings.addProduct}
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{form.getValues('id') ? t.myListings.editProduct : t.myListings.addNewProduct}</DialogTitle>
                        </DialogHeader>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t.myListings.form.title.label}</FormLabel>
                                            <FormControl>
                                                <Input placeholder={t.myListings.form.title.placeholder} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t.myListings.form.description.label}</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder={t.myListings.form.description.placeholder} {...field} />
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
                                                <FormLabel>{t.myListings.form.category.label}</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger><SelectValue placeholder={t.myListings.form.category.placeholder} /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {categories.map(cat => (
                                                            <SelectItem key={cat} value={cat}>{t.marketplace.filters[cat]}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="status"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t.myListings.form.status.label}</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger><SelectValue placeholder={t.myListings.form.status.placeholder} /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="available">{t.myListings.form.status.available}</SelectItem>
                                                        <SelectItem value="unavailable">{t.myListings.form.status.unavailable}</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                     <FormField
                                        control={form.control}
                                        name="price"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t.myListings.form.price.label}</FormLabel>
                                                <FormControl>
                                                    <Input type="number" step="0.01" placeholder={t.myListings.form.price.placeholder} {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name="unit"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t.myListings.form.unit.label}</FormLabel>
                                                <FormControl>
                                                    <Input placeholder={t.myListings.form.unit.placeholder} {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                     <FormField
                                        control={form.control}
                                        name="quantity"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>{t.myListings.form.quantity.label}</FormLabel>
                                                <FormControl>
                                                    <Input type="number" placeholder={t.myListings.form.quantity.placeholder} {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                 <FormField
                                    control={form.control}
                                    name="location"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>{t.myListings.form.location.label}</FormLabel>
                                            <FormControl>
                                                <Input placeholder={t.myListings.form.location.placeholder} {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button type="button" variant="ghost">{t.myListings.form.cancel}</Button>
                                    </DialogClose>
                                    <Button type="submit">{t.myListings.form.save}</Button>
                                </DialogFooter>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>
            <div className="space-y-4">
                 {farmerProducts.length > 0 ? farmerProducts.map(product => {
                    let Icon = null;
                    if (product.title.toLowerCase().includes('tomatoes')) {
                        Icon = GiTomato;
                    } else {
                        const agroGood = getAgroGoodById(product.category === 'grain' ? product.title.toLowerCase().split(' ')[1] : product.title.toLowerCase());
                        if (agroGood) {
                            Icon = ICONS[agroGood.icon];
                        }
                    }

                     return (
                         <Card key={product.id} className="flex flex-col md:flex-row items-start gap-4 p-4">
                             <div className="w-full md:w-24 flex justify-center items-center">
                                {Icon ? (
                                    <Icon className="w-16 h-16 text-primary" />
                                ) : (
                                    <div className="w-16 h-16 bg-muted rounded-md" />
                                )}
                             </div>
                             <div className="flex-grow">
                                 <CardHeader className="p-0">
                                    <div className="flex justify-between items-start">
                                         <CardTitle className="text-xl mb-1">{product.title}</CardTitle>
                                         <Badge variant={product.status === 'available' ? 'default' : 'destructive'}>{product.status}</Badge>
                                    </div>
                                    <CardDescription className="line-clamp-2">{product.description}</CardDescription>
                                 </CardHeader>
                                 <CardContent className="p-0 mt-2 space-y-2">
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                                        <div className="font-semibold">{formatCurrency(product.price)} <span className="font-normal text-muted-foreground">{t.marketplace.perUnit.replace('{unit}', product.unit)}</span></div>
                                        <div className="text-muted-foreground">|</div>
                                        <div><span className="font-semibold">{product.quantity}</span> {t.myListings.form.unit.label.toLowerCase()}s {t.myListings.form.status.available.toLowerCase()}</div>
                                        <div className="text-muted-foreground">|</div>
                                        <div>{product.location}</div>
                                    </div>
                                 </CardContent>
                             </div>
                             <CardFooter className="p-0 w-full md:w-auto flex flex-row md:flex-col justify-end md:justify-start items-center gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleEdit(product)} className="w-full sm:w-auto">
                                    <FaPen className="mr-2 h-4 w-4" />
                                    {t.myListings.form.edit}
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" size="sm" className="w-full sm:w-auto">
                                            <FaTrash className="mr-2 h-4 w-4" />
                                            {t.myListings.form.delete}
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>{t.myListings.deleteConfirmation.title}</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                {t.myListings.deleteConfirmation.description}
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>{t.myListings.deleteConfirmation.cancel}</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDelete(product.id)}>{t.myListings.deleteConfirmation.confirm}</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </CardFooter>
                         </Card>
                     )
                 }) : (
                     <Card className="text-center p-8 border-dashed">
                         <div className="flex flex-col items-center gap-4">
                            <FaShoppingCart className="w-16 h-16 text-muted-foreground" />
                            <CardTitle>{t.myListings.noProducts.title}</CardTitle>
                             <CardContent className="pt-0">
                               <p>{t.myListings.noProducts.description}</p>
                            </CardContent>
                         </div>
                    </Card>
                )}
            </div>
        </div>
    );
}
