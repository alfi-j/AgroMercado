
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
            const storedProducts = localStorage.getItem('agriValueProducts');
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
                localStorage.setItem('agriValueProducts', JSON.stringify(products));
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
                    <h1 className="text-3xl font-bold font-headline text-foreground">{t.sidebar.myListings}</h1>
                    <p className="text-muted-foreground">Manage your products available in the marketplace.</p>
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
                            Add Product
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{form.getValues('id') ? "Edit Product" : "Add a New Product"}</DialogTitle>
                        </DialogHeader>
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-[70vh] overflow-y-auto p-2">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Product Title</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g., Fresh Organic Maize" {...field} />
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
                                            <FormLabel>Description</FormLabel>
                                            <FormControl>
                                                <Textarea placeholder="Describe your product in detail..." {...field} />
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
                                                <FormLabel>Category</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {categories.map(cat => (
                                                            <SelectItem key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</SelectItem>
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
                                                <FormLabel>Status</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="available">Available</SelectItem>
                                                        <SelectItem value="unavailable">Unavailable</SelectItem>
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
                                                <FormLabel>Price</FormLabel>
                                                <FormControl>
                                                    <Input type="number" step="0.01" placeholder="e.g., 25.00" {...field} />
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
                                                <FormLabel>Unit</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="e.g., 50kg bag" {...field} />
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
                                                <FormLabel>Quantity</FormLabel>
                                                <FormControl>
                                                    <Input type="number" placeholder="e.g., 100" {...field} />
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
                                            <FormLabel>Location</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g., Ashanti Region, GH" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button type="button" variant="ghost">Cancel</Button>
                                    </DialogClose>
                                    <Button type="submit">Save Product</Button>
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
                        Icon = ICONS['Tomato'];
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
                                        <div className="font-semibold">{formatCurrency(product.price)} <span className="font-normal text-muted-foreground">per {product.unit}</span></div>
                                        <div className="text-muted-foreground">|</div>
                                        <div><span className="font-semibold">{product.quantity}</span> units available</div>
                                        <div className="text-muted-foreground">|</div>
                                        <div>{product.location}</div>
                                    </div>
                                 </CardContent>
                             </div>
                             <CardFooter className="p-0 w-full md:w-auto flex flex-row md:flex-col justify-end md:justify-start items-center gap-2">
                                <Button variant="outline" size="sm" onClick={() => handleEdit(product)} className="w-full sm:w-auto">
                                    <FaPen className="mr-2 h-4 w-4" />
                                    Edit
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" size="sm" className="w-full sm:w-auto">
                                            <FaTrash className="mr-2 h-4 w-4" />
                                            Delete
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete this product listing.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDelete(product.id)}>Yes, delete</AlertDialogAction>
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
                            <CardTitle>You have no products listed</CardTitle>
                             <CardContent className="pt-0">
                               <p>Click 'Add Product' to create your first listing.</p>
                            </CardContent>
                         </div>
                    </Card>
                )}
            </div>
        </div>
    );
}
