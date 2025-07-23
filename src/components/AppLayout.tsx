
"use client";

import { Leaf } from 'lucide-react';
import { TabNavigation } from '@/components/TabNavigation';

function AppLogo() {
    return (
         <div className="flex items-center gap-2 p-2">
            <Leaf className="w-8 h-8 text-primary" />
            <h1 className="text-xl font-bold text-primary font-headline">AgriValue</h1>
        </div>
    )
}

export function AppLayout({ children }: { children: React.ReactNode }) {

  return (
    <div className="flex flex-col min-h-svh">
        <header className="sticky top-0 z-50 flex items-center justify-between h-16 px-4 border-b bg-background/80 backdrop-blur-sm">
          <AppLogo />
          <div className="hidden md:block">
            <TabNavigation />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">
            {children}
        </main>
        <footer className="md:hidden sticky bottom-0 z-10 p-2 border-t bg-background/95">
            <TabNavigation />
        </footer>
    </div>
  );
}
