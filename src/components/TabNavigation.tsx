
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Settings, CalendarDays, Moon, ShoppingCart, LayoutList, MessageSquare, LineChart } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

export function TabNavigation() {
    const pathname = usePathname();
    const { t } = useSettings();
    const { user } = useAuth();

    const navItems = [
        { href: '/', label: t.sidebar.dashboard, icon: LineChart, isActive: pathname === '/' },
        { href: '/marketplace', label: t.sidebar.marketplace, icon: ShoppingCart, isActive: pathname.startsWith('/marketplace') },
        { href: '/schedule', label: t.sidebar.schedule, icon: CalendarDays, isActive: pathname.startsWith('/schedule') },
        { href: '/moon-calendar', label: t.sidebar.moonCalendar, icon: Moon, isActive: pathname.startsWith('/moon-calendar') },
        ...(user?.role === 'farmer' ? [{ href: '/my-listings', label: t.sidebar.myListings, icon: LayoutList, isActive: pathname.startsWith('/my-listings') }] : []),
        ...(user ? [{ href: '/orders', label: t.sidebar.orders, icon: Home, isActive: pathname.startsWith('/orders') }] : []),
        ...(user ? [{ href: '/messages', label: t.sidebar.messages, icon: MessageSquare, isActive: pathname.startsWith('/messages') }] : []),
        { href: '/settings', label: t.sidebar.settings, icon: Settings, isActive: pathname.startsWith('/settings') },
    ];

    return (
        <nav className="flex items-center justify-around w-full gap-1 md:justify-center">
            {navItems.map(item => {
                const Icon = item.icon;
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            "flex flex-col items-center justify-center gap-1 px-2 py-2 text-sm font-medium transition-colors rounded-md md:flex-row md:py-2 md:px-3",
                            "text-[10px] sm:text-xs md:text-sm",
                            item.isActive
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        )}
                        aria-current={item.isActive ? 'page' : undefined}
                    >
                        <Icon className="w-4 h-4 md:w-5 md:h-5" />
                        <span className="text-center">{item.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}
