"use client";

import { SettingsClient } from '@/components/SettingsClient';
import { useSettings } from '@/contexts/SettingsContext';

export default function SettingsPage() {
    const { t } = useSettings();
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline text-foreground">{t.settings.title}</h1>
                <p className="text-muted-foreground">{t.settings.description}</p>
            </div>
            <SettingsClient />
        </div>
    );
}
