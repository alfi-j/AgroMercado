import { SettingsClient } from '@/components/SettingsClient';

export default function SettingsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold font-headline text-foreground">Settings</h1>
                <p className="text-muted-foreground">Customize your app experience.</p>
            </div>
            <SettingsClient />
        </div>
    );
}
