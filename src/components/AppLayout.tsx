
"use client";

import { FaLeaf, FaSignInAlt, FaSignOutAlt, FaRegUserCircle } from 'react-icons/fa';
import { TabNavigation } from '@/components/TabNavigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from './ui/button';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSettings } from '@/contexts/SettingsContext';


function UserNav() {
    const { user, logout } = useAuth();
    const { t } = useSettings();

    if (!user) {
        return (
            <Button asChild>
                <Link href="/login">
                    <FaSignInAlt className="mr-2" />
                    {t.auth.login}
                </Link>
            </Button>
        )
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                 <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout}>
                    <FaSignOutAlt className="mr-2 h-4 w-4" />
                    <span>{t.auth.logout}</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

function AppLogo() {
    const { t } = useSettings();
    return (
         <div className="flex items-center gap-2 p-2">
            <FaLeaf className="w-8 h-8 text-primary" />
            <h1 className="text-xl font-bold text-primary font-headline">{t.appName}</h1>
        </div>
    )
}

export function AppLayout({ children }: { children: React.ReactNode }) {

  return (
    <div className="flex flex-col min-h-svh">
        <header className="sticky top-0 z-50 flex items-center justify-between h-16 px-4 border-b bg-background/80 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <AppLogo />
             <div className="hidden md:block">
                <TabNavigation />
            </div>
          </div>
          <UserNav />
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
