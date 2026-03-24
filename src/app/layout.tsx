
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { MapProvider } from '@/contexts/MapContext';
import { AppLayout } from '@/components/AppLayout';

export const metadata: Metadata = {
  title: 'AgroMarket - Agricultural Market Prices',
  description: 'Track real-time prices for agricultural commodities.',
  alternates: {
    languages: {
      'en': '/en',
      'es': '/es',
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
          <SettingsProvider>
            <MapProvider>
              <AppLayout>{children}</AppLayout>
              <Toaster />
            </MapProvider>
          </SettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
