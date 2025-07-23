
"use client";

import { useSettings, type Country } from "@/contexts/SettingsContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function SettingsClient() {
    const { settings, setSettings, t, countries } = useSettings();

    const handleCountryChange = (countryCode: string) => {
        const country = countries.find(c => c.code === countryCode);
        if (country) {
            setSettings({ country });
        }
    };

    return (
        <Card className="max-w-md">
            <CardHeader>
                <CardTitle>{t.settings.preferences.title}</CardTitle>
                <CardDescription>{t.settings.preferences.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label htmlFor="language-select">{t.settings.language.label}</Label>
                    <Select
                        value={settings.language}
                        onValueChange={(value) => setSettings({ language: value as 'en' | 'es' })}
                    >
                        <SelectTrigger id="language-select" className="w-full">
                            <SelectValue placeholder={t.settings.language.placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="en">{t.settings.language.english}</SelectItem>
                            <SelectItem value="es">{t.settings.language.spanish}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label htmlFor="currency-select">{t.settings.currency.label}</Label>
                    <Select
                        value={settings.currency}
                        onValueChange={(value) => setSettings({ currency: value as any })}
                    >
                        <SelectTrigger id="currency-select" className="w-full">
                            <SelectValue placeholder={t.settings.currency.placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="USD">{t.settings.currency.usd}</SelectItem>
                            <SelectItem value="GHS">{t.settings.currency.ghs}</SelectItem>
                            <SelectItem value="NGN">{t.settings.currency.ngn}</SelectItem>
                            <SelectItem value="BRL">{t.settings.currency.brl}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="country-select">{t.settings.country.label}</Label>
                    <Select
                        value={settings.country.code}
                        onValueChange={handleCountryChange}
                    >
                        <SelectTrigger id="country-select" className="w-full">
                            <SelectValue placeholder={t.settings.country.placeholder} />
                        </SelectTrigger>
                        <SelectContent>
                            {countries.map(country => (
                                <SelectItem key={country.code} value={country.code}>
                                    {t.settings.country.countries[country.code as keyof typeof t.settings.country.countries] || country.name} (UTC{country.utcOffset >= 0 ? '+' : ''}{country.utcOffset})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
    );
}
