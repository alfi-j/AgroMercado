"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { locales, type Locale, type Translations } from '@/lib/locales';

type Currency = 'USD' | 'GHS' | 'NGN' | 'BRL';

interface Settings {
  currency: Currency;
  language: Locale;
}

interface SettingsContextType {
  settings: Settings;
  setSettings: (settings: Partial<Settings>) => void;
  formatCurrency: (value: number) => string;
  t: Translations;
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
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('agriValueSettings');
      if (storedSettings) {
        setSettingsState(JSON.parse(storedSettings));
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
            localStorage.setItem('agriValueSettings', JSON.stringify(updatedSettings));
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
    <SettingsContext.Provider value={{ settings, setSettings, formatCurrency, t }}>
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
