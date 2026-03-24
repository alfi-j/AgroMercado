
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { locales, type Locale, type Translations } from '@/lib/locales';

type Currency = 'USD' | 'GHS' | 'NGN' | 'BRL';

export interface Country {
    name: string;
    code: string;
    utcOffset: number;
}

export const countries: Country[] = [
    // Non-Latin American countries
    { name: 'United States (PT)', code: 'US-PT', utcOffset: -7 },
    { name: 'Nigeria', code: 'NG', utcOffset: 1 },
    { name: 'Ghana', code: 'GH', utcOffset: 0 },
    { name: 'Spain', code: 'ES', utcOffset: 2 },
    // Latin American countries
    { name: 'Argentina', code: 'AR', utcOffset: -3 },
    { name: 'Bolivia', code: 'BO', utcOffset: -4 },
    { name: 'Brazil (Brasília)', code: 'BR', utcOffset: -3 },
    { name: 'Chile', code: 'CL', utcOffset: -4 },
    { name: 'Colombia', code: 'CO', utcOffset: -5 },
    { name: 'Costa Rica', code: 'CR', utcOffset: -6 },
    { name: 'Cuba', code: 'CU', utcOffset: -5 },
    { name: 'Dominican Republic', code: 'DO', utcOffset: -4 },
    { name: 'Ecuador', code: 'EC', utcOffset: -5 },
    { name: 'El Salvador', code: 'SV', utcOffset: -6 },
    { name: 'Guatemala', code: 'GT', utcOffset: -6 },
    { name: 'Honduras', code: 'HN', utcOffset: -6 },
    { name: 'Mexico', code: 'MX', utcOffset: -6 },
    { name: 'Nicaragua', code: 'NI', utcOffset: -6 },
    { name: 'Panama', code: 'PA', utcOffset: -5 },
    { name: 'Paraguay', code: 'PY', utcOffset: -4 },
    { name: 'Peru', code: 'PE', utcOffset: -5 },
    { name: 'Puerto Rico', code: 'PR', utcOffset: -4 },
    { name: 'Uruguay', code: 'UY', utcOffset: -3 },
    { name: 'Venezuela', code: 'VE', utcOffset: -4 },
];


interface Settings {
  currency: Currency;
  language: Locale;
  country: Country;
}

interface SettingsContextType {
  settings: Settings;
  setSettings: (settings: Partial<Settings>) => void;
  formatCurrency: (value: number) => string;
  t: Translations;
  countries: Country[];
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const currencySymbols: Record<Currency, string> = {
    USD: '$',
    GHS: '₵',
    NGN: '₦',
    BRL: 'R$'
};

const conversionRates: Record<Currency, number> = {
    USD: 1,
    GHS: 14.5,
    NGN: 1480,
    BRL: 5.4,
};

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettingsState] = useState<Settings>({
    currency: 'USD',
    language: 'es', // Default to Spanish
    country: countries.find(c => c.code === 'MX') || countries[0], // Default to Mexico
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('agroMarketSettings');
      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings);
        // Ensure country is a valid object, not just a code
        if (parsedSettings.country && typeof parsedSettings.country === 'string') {
            const foundCountry = countries.find(c => c.code === parsedSettings.country);
            if(foundCountry) parsedSettings.country = foundCountry;
            else parsedSettings.country = countries.find(c => c.code === 'MX') || countries[0];
        }
        if(!parsedSettings.country) {
            parsedSettings.country = countries.find(c => c.code === 'MX') || countries[0];
        }
        setSettingsState(parsedSettings);
      }
    } catch (error) {
      console.error("Could not parse settings from localStorage", error);
    } finally {
        setIsInitialized(true);
    }
  }, []);

  const setSettings = (newSettings: Partial<Settings>) => {
    setSettingsState(prev => {
        const updatedSettings = { ...prev, ...newSettings };
        try {
            // Store country code instead of the full object
            const settingsToStore = {
                ...updatedSettings,
                country: updatedSettings.country.code,
            };
            localStorage.setItem('agroMarketSettings', JSON.stringify(settingsToStore));
        } catch (error) {
            console.error("Could not save settings to localStorage", error);
        }
        return updatedSettings;
    });
  };

  const formatCurrency = (value: number) => {
    if (!isInitialized) return '...'; 
    const convertedValue = value * (conversionRates[settings.currency] || 1);
    
    const locale = settings.language === 'es' ? 'es-ES' : 'en-US';

    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: settings.currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(convertedValue);
  };

  const t = locales[settings.language];
  
  if (!isInitialized) {
      return null;
  }

  return (
    <SettingsContext.Provider value={{ settings, setSettings, formatCurrency, t, countries }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
