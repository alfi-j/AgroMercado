"use client";

import { useSettings } from "@/contexts/SettingsContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function SettingsClient() {
    const { settings, setSettings } = useSettings();

    return (
        <Card className="max-w-md">
            <CardHeader>
                <CardTitle>Preferences</CardTitle>
                <CardDescription>Adjust language and currency settings.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="language-select">Language</Label>
                    <Select
                        value={settings.language}
                        onValueChange={(value) => setSettings({ language: value as 'en' | 'es' })}
                    >
                        <SelectTrigger id="language-select" className="w-full">
                            <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="en">English</SelectItem>
                            <SelectItem value="es">Español (Spanish)</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="currency-select">Currency</Label>
                    <Select
                        value={settings.currency}
                        onValueChange={(value) => setSettings({ currency: value as any })}
                    >
                        <SelectTrigger id="currency-select" className="w-full">
                            <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="USD">USD ($) - US Dollar</SelectItem>
                            <SelectItem value="GHS">GHS (₵) - Ghanaian Cedi</SelectItem>
                            <SelectItem value="NGN">NGN (₦) - Nigerian Naira</SelectItem>
                            <SelectItem value="BRL">BRL (R$) - Brazilian Real</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
    );
}
