"use client";

import { useState, useEffect } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

const onboardingSteps = [
    {
        title: "Welcome to AgriValue!",
        description: "Your personal guide to agricultural commodity prices. Let's take a quick tour.",
        image: "https://placehold.co/400x300",
        imageHint: "farm landscape"
    },
    {
        title: "The Dashboard",
        description: "Here you can see an overview of the latest prices for key goods. Click on any card to see more details.",
        image: "https://placehold.co/400x300",
        imageHint: "dashboard analytics"
    },
    {
        title: "Detailed View & Trends",
        description: "Dive deep into a specific commodity. View price history, averages, and trends on an interactive chart.",
        image: "https://placehold.co/400x300",
        imageHint: "stock chart"
    },
    {
        title: "Customize Your Experience",
        description: "Go to the Settings page to change your preferred language and currency. Your preferences are saved automatically.",
        image: "https://placehold.co/400x300",
        imageHint: "settings gear"
    },
];

export function Onboarding() {
    const [isOpen, setIsOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        const hasOnboarded = localStorage.getItem('agriValueOnboarded');
        if (!hasOnboarded) {
            setIsOpen(true);
        }
    }, []);

    const handleFinish = () => {
        localStorage.setItem('agriValueOnboarded', 'true');
        setIsOpen(false);
    };

    if (!isMounted) {
        return null;
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[525px]">
                <Carousel className="w-full">
                    <CarouselContent>
                        {onboardingSteps.map((step, index) => (
                            <CarouselItem key={index}>
                                <div className="p-1">
                                    <div className="flex flex-col items-center justify-center p-6 space-y-4 text-center">
                                        <Image
                                            src={step.image}
                                            alt={step.title}
                                            width={400}
                                            height={300}
                                            className="rounded-lg object-cover"
                                            data-ai-hint={step.imageHint}
                                        />
                                        <DialogHeader>
                                            <DialogTitle className="text-2xl font-headline">{step.title}</DialogTitle>
                                            <DialogDescription>{step.description}</DialogDescription>
                                        </DialogHeader>
                                    </div>
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                </Carousel>
                <DialogFooter>
                    <Button onClick={handleFinish} className="w-full">Get Started</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
