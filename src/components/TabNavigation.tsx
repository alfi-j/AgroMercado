
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaCog, FaShoppingCart, FaRegListAlt, FaRegComments, FaMapMarkedAlt } from 'react-icons/fa';
import { BsCalendarDate, BsHouseDoor } from 'react-icons/bs';
import { useSettings } from '@/contexts/SettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

export function TabNavigation() {
    const pathname = usePathname();
    const { t } = useSettings();
    const { user } = useAuth();

    const navItems = [
        { href: '/marketplace', label: t.sidebar.marketplace, icon: FaShoppingCart, isActive: pathname === '/' || pathname.startsWith('/marketplace') },
        { href: '/calendar', label: t.sidebar.calendar, icon: BsCalendarDate, isActive: pathname.startsWith('/calendar') || pathname.startsWith('/schedule') || pathname.startsWith('/moon-calendar') },
        { href: '/territory-map', label: t.sidebar.territoryMap, icon: FaMapMarkedAlt, isActive: pathname.startsWith('/territory-map') },
        ...(user?.role === 'farmer' ? [{ href: '/my-listings', label: t.sidebar.myListings, icon: FaRegListAlt, isActive: pathname.startsWith('/my-listings') }] : []),
        ...(user ? [{ href: '/orders', label: t.sidebar.orders, icon: BsHouseDoor, isActive: pathname.startsWith('/orders') }] : []),
        ...(user ? [{ href: '/messages', label: t.sidebar.messages, icon: FaRegComments, isActive: pathname.startsWith('/messages') }] : []),
        { href: '/settings', label: t.sidebar.settings, icon: FaCog, isActive: pathname.startsWith('/settings') },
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
