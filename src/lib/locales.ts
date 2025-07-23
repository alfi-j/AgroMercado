export type Locale = 'en' | 'es';

const en = {
    sidebar: {
        dashboard: 'Dashboard',
        schedule: 'Schedule',
        settings: 'Settings',
    },
    dashboard: {
        title: 'Market Dashboard',
        description: 'Live prices for key agricultural commodities.',
        refresh: 'Refresh Prices',
        refreshing: 'Refreshing...',
        vsLastPrice: 'vs last price',
    },
    product: {
        currentPrice: 'Current Price',
        fromLastPrice: 'from last price',
        thirtyDayAverage: '30-Day Average',
        thirtyDayAverageDesc: 'Average price over the last month',
        thirtyDayTrend: '30-Day Price Trend',
        thirtyDayTrendDesc: 'Price fluctuation over the last 30 days. All prices are in USD and converted to your local currency.',
        price: 'Price',
        growingGuide: 'Growing Guide',
        growingGuideDesc: 'Get AI-powered tips on how to cultivate this crop.',
        generateGuide: 'Generate Guide',
        guideError: 'Could not generate the guide. Please try again.',
    },
    settings: {
        title: 'Settings',
        description: 'Customize your app experience.',
        preferences: {
            title: 'Preferences',
            description: 'Adjust language and currency settings.',
        },
        language: {
            label: 'Language',
            placeholder: 'Select language',
            english: 'English',
            spanish: 'Español (Spanish)',
        },
        currency: {
            label: 'Currency',
            placeholder: 'Select currency',
            usd: 'USD ($) - US Dollar',
            ghs: 'GHS (₵) - Ghanaian Cedi',
            ngn: 'NGN (₦) - Nigerian Naira',
            brl: 'BRL (R$) - Brazilian Real',
        }
    },
    onboarding: {
        step1: {
            title: "Welcome to AgriValue!",
            description: "Your personal guide to agricultural commodity prices. Let's take a quick tour.",
        },
        step2: {
            title: "The Dashboard",
            description: "Here you can see an overview of the latest prices for key goods. Click on any card to see more details.",
        },
        step3: {
            title: "Detailed View & Trends",
            description: "Dive deep into a specific commodity. View price history, averages, and trends on an interactive chart.",
        },
        step4: {
            title: "Customize Your Experience",
            description: "Go to the Settings page to change your preferred language and currency. Your preferences are saved automatically.",
        },
        getStarted: "Get Started",
    },
    goods: {
        cocoa: 'Cocoa',
        coffee: 'Coffee',
        maize: 'Maize (Corn)',
    },
    descriptions: {
        cocoa: 'A key ingredient for chocolate, grown primarily in tropical regions. Prices are volatile due to weather and global demand.',
        coffee: 'One of the world\'s most popular beverages. Arabica and Robusta are the two main varieties, with prices varying based on quality and origin.',
        maize: 'A staple food crop and a major source of animal feed and biofuel. Its market is influenced by energy prices and agricultural policies.',
    },
    schedule: {
        title: 'Crop Schedule',
        description: 'Your upcoming farming activities and reminders.',
        categories: {
            planting: 'Planting',
            maintenance: 'Maintenance',
            harvest: 'Harvest',
            planning: 'Planning',
        }
    }
};

const es: typeof en = {
    sidebar: {
        dashboard: 'Tablero',
        schedule: 'Agenda',
        settings: 'Ajustes',
    },
    dashboard: {
        title: 'Tablero de Mercado',
        description: 'Precios en vivo de los principales productos agrícolas.',
        refresh: 'Actualizar Precios',
        refreshing: 'Actualizando...',
        vsLastPrice: 'vs último precio',
    },
    product: {
        currentPrice: 'Precio Actual',
        fromLastPrice: 'desde el último precio',
        thirtyDayAverage: 'Promedio de 30 Días',
        thirtyDayAverageDesc: 'Precio promedio durante el último mes',
        thirtyDayTrend: 'Tendencia de Precios de 30 Días',
        thirtyDayTrendDesc: 'Fluctuación de precios en los últimos 30 días. Todos los precios están en USD y se convierten a su moneda local.',
        price: 'Precio',
        growingGuide: 'Guía de Cultivo',
        growingGuideDesc: 'Obtén consejos de IA sobre cómo cultivar este producto.',
        generateGuide: 'Generar Guía',
        guideError: 'No se pudo generar la guía. Por favor, inténtalo de nuevo.',
    },
    settings: {
        title: 'Ajustes',
        description: 'Personaliza la experiencia de tu aplicación.',
        preferences: {
            title: 'Preferencias',
            description: 'Ajusta la configuración de idioma y moneda.',
        },
        language: {
            label: 'Idioma',
            placeholder: 'Seleccionar idioma',
            english: 'Inglés',
            spanish: 'Español',
        },
        currency: {
            label: 'Moneda',
            placeholder: 'Seleccionar moneda',
            usd: 'USD ($) - Dólar estadounidense',
            ghs: 'GHS (₵) - Cedi ghanés',
            ngn: 'NGN (₦) - Naira nigeriana',
            brl: 'BRL (R$) - Real brasileño',
        }
    },
    onboarding: {
        step1: {
            title: "¡Bienvenido a AgriValue!",
            description: "Tu guía personal de precios de productos agrícolas. Demos un recorrido rápido.",
        },
        step2: {
            title: "El Tablero",
            description: "Aquí puedes ver un resumen de los últimos precios de los productos clave. Haz clic en cualquier tarjeta para ver más detalles.",
        },
        step3: {
            title: "Vista Detallada y Tendencias",
            description: "Profundiza en un producto específico. Consulta el historial de precios, promedios y tendencias en un gráfico interactivo.",
        },
        step4: {
            title: "Personaliza Tu Experiencia",
            description: "Ve a la página de Ajustes para cambiar tu idioma y moneda preferidos. Tus preferencias se guardan automáticamente.",
        },
        getStarted: "Comenzar",
    },
    goods: {
        cocoa: 'Cacao',
        coffee: 'Café',
        maize: 'Maíz',
    },
    descriptions: {
        cocoa: 'Un ingrediente clave para el chocolate, cultivado principalmente en regiones tropicales. Los precios son volátiles debido al clima y la demanda mundial.',
        coffee: 'Una de las bebidas más populares del mundo. Arábica y Robusta son las dos variedades principales, con precios que varían según la calidad y el origen.',
        maize: 'Un cultivo alimenticio básico y una fuente importante de alimento para animales y biocombustible. Su mercado está influenciado por los precios de la energía y las políticas agrícolas.',
    },
    schedule: {
        title: 'Agenda de Cultivo',
        description: 'Tus próximas actividades agrícolas y recordatorios.',
        categories: {
            planting: 'Siembra',
            maintenance: 'Mantenimiento',
            harvest: 'Cosecha',
            planning: 'Planificación',
        }
    }
};

export const locales = { en, es };

export type Translations = typeof en;
