
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, Leaf, CalendarDays, Moon } from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  useSidebar
} from '@/components/ui/sidebar';
import { useSettings } from '@/contexts/SettingsContext';

function AppLogo() {
    const { state } = useSidebar();
    return (
         <div className="flex items-center gap-2 p-2">
            <Leaf className="w-8 h-8 text-primary" />
            {state === 'expanded' && <h1 className="text-xl font-bold text-primary font-headline">AgriValue</h1>}
        </div>
    )
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useSettings();

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <AppLogo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname === '/'}
                tooltip={t.sidebar.dashboard}
              >
                <Link href="/">
                  <Home />
                  <span>{t.sidebar.dashboard}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith('/schedule')}
                tooltip={t.sidebar.schedule}
              >
                <Link href="/schedule">
                  <CalendarDays />
                  <span>{t.sidebar.schedule}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith('/moon-calendar')}
                tooltip={t.sidebar.moonCalendar}
              >
                <Link href="/moon-calendar">
                  <Moon />
                  <span>{t.sidebar.moonCalendar}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith('/settings')}
                tooltip={t.sidebar.settings}
              >
                <Link href="/settings">
                  <Settings />
                  <span>{t.sidebar.settings}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex items-center h-14 px-4 border-b bg-background/80 backdrop-blur-sm md:hidden">
          <SidebarTrigger />
          <h1 className="ml-4 text-lg font-bold text-primary font-headline">AgriValue</h1>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">
            {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
