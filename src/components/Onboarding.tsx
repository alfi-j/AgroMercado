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
import { useSettings } from '@/contexts/SettingsContext';

export function Onboarding() {
    const [isOpen, setIsOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const { t } = useSettings();

    const onboardingSteps = [
        {
            title: t.onboarding.step1.title,
            description: t.onboarding.step1.description,
            image: "https://placehold.co/400x300",
            imageHint: "farm landscape"
        },
        {
            title: t.onboarding.step2.title,
            description: t.onboarding.step2.description,
            image: "https://placehold.co/400x300",
            imageHint: "dashboard analytics"
        },
        {
            title: t.onboarding.step3.title,
            description: t.onboarding.step3.description,
            image: "https://placehold.co/400x300",
            imageHint: "stock chart"
        },
        {
            title: t.onboarding.step4.title,
            description: t.onboarding.step4.description,
            image: "https://placehold.co/400x300",
            imageHint: "settings gear"
        },
    ];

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
                    <Button onClick={handleFinish} className="w-full">{t.onboarding.getStarted}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
