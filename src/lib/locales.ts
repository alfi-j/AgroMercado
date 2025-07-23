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
        growingGuideDesc: 'A comprehensive guide to cultivating this crop.',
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
        addTask: 'Add Task',
        editTask: 'Edit Task',
        deleteTask: 'Delete',
        categories: {
            planting: 'Planting',
            maintenance: 'Maintenance',
            harvest: 'Harvest',
            planning: 'Planning',
        },
        form: {
            task: {
                label: 'Task',
                placeholder: 'e.g., Water the fields',
            },
            category: {
                label: 'Category',
                placeholder: 'Select a category',
            },
            crop: {
                label: 'Crop',
                placeholder: 'Select a crop',
            },
            date: {
                label: 'Date',
                placeholder: 'Pick a date',
            },
            save: 'Save Task',
            cancel: 'Cancel',
        },
        noTasks: {
            title: "No tasks scheduled",
            description: "Click 'Add Task' to plan your farming activities.",
        }
    },
    guides: {
        cocoa: `1. Climate: Requires high temperatures (21-32°C), high humidity, and ample rainfall (1,500-2,500 mm annually).
2. Soil: Needs deep, well-drained, and nutrient-rich loamy soil with a pH between 6.0 and 7.5.
3. Planting: Propagate from seeds or cuttings. Plant during the rainy season in shaded areas.
4. Maintenance: Regularly weed, prune to shape the tree and remove dead branches, and apply fertilizer (NPK).
5. Pest/Disease Control: Watch for black pod disease and capsid bugs. Use approved fungicides and insecticides.
6. Harvest: Pods are ready in 5-6 months. Harvest mature pods using a sharp knife, then ferment and dry the beans.`,
        coffee: `1. Climate: Arabica prefers high altitudes (600-2000m) and temperatures of 15-24°C. Robusta tolerates warmer climates.
2. Soil: Requires deep, fertile, well-drained loamy soil with a pH of 6.0-6.5.
3. Planting: Best propagated from seeds (beans). Plant seedlings at the start of the rainy season.
4. Maintenance: Prune annually to encourage new growth. Apply mulch and balanced fertilizers.
5. Pest/Disease Control: Combat coffee leaf rust and coffee berry borer. Integrated pest management is key.
6. Harvest: Berries ripen about 7-9 months after flowering. Selectively pick only the ripe, red cherries. Process (wet or dry) and dry the beans.`,
        maize: `1. Climate: Grows in a wide range of climates but thrives in warm, sunny conditions (20-30°C).
2. Soil: Prefers well-drained, fertile loam or sandy loam soils with a pH between 5.8 and 6.8.
3. Planting: Sow seeds 2.5-5 cm deep. Spacing depends on the variety but is typically 20-30 cm apart in rows.
4. Maintenance: Requires significant nitrogen, so fertilize accordingly. Ensure consistent watering, especially during tasseling and silking.
5. Pest/Disease Control: Monitor for pests like the fall armyworm and diseases like maize streak virus.
6. Harvest: Ready for harvest in 3-4 months when the silks have dried and kernels are firm. Can be harvested green (for eating) or left to dry on the stalk.`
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
        growingGuideDesc: 'Una guía completa para cultivar este producto.',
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
        addTask: 'Añadir Tarea',
        editTask: 'Editar Tarea',
        deleteTask: 'Eliminar',
        categories: {
            planting: 'Siembra',
            maintenance: 'Mantenimiento',
            harvest: 'Cosecha',
            planning: 'Planificación',
        },
        form: {
            task: {
                label: 'Tarea',
                placeholder: 'Ej: Regar los campos',
            },
            category: {
                label: 'Categoría',
                placeholder: 'Seleccionar una categoría',
            },
            crop: {
                label: 'Cultivo',
                placeholder: 'Seleccionar un cultivo',
            },
            date: {
                label: 'Fecha',
                placeholder: 'Elegir una fecha',
            },
            save: 'Guardar Tarea',
            cancel: 'Cancelar',
        },
        noTasks: {
            title: "No hay tareas programadas",
            description: "Haz clic en 'Añadir Tarea' para planificar tus actividades agrícolas.",
        }
    },
    guides: {
        cocoa: `1. Clima: Requiere altas temperaturas (21-32°C), alta humedad y abundantes lluvias (1,500-2,500 mm anuales).
2. Suelo: Necesita un suelo franco, profundo, bien drenado y rico en nutrientes con un pH entre 6.0 y 7.5.
3. Siembra: Propagar a partir de semillas o esquejes. Plantar durante la temporada de lluvias en áreas sombreadas.
4. Mantenimiento: Desmalezar regularmente, podar para dar forma al árbol y eliminar ramas muertas, y aplicar fertilizante (NPK).
5. Control de Plagas/Enfermedades: Vigilar la enfermedad de la mazorca negra y los insectos cápsidos. Usar fungicidas e insecticidas aprobados.
6. Cosecha: Las mazorcas están listas en 5-6 meses. Cosechar las mazorcas maduras con un cuchillo afilado, luego fermentar y secar los granos.`,
        coffee: `1. Clima: Arábica prefiere altitudes elevadas (600-2000m) y temperaturas de 15-24°C. Robusta tolera climas más cálidos.
2. Suelo: Requiere un suelo franco, profundo, fértil y bien drenado con un pH de 6.0-6.5.
3. Siembra: Se propaga mejor a partir de semillas (granos). Plantar las plántulas al inicio de la temporada de lluvias.
4. Mantenimiento: Podar anualmente para fomentar nuevo crecimiento. Aplicar mantillo y fertilizantes balanceados.
5. Control de Plagas/Enfermedades: Combatir la roya de la hoja del café y el barrenador del grano de café. El manejo integrado de plagas es clave.
6. Cosecha: Las cerezas maduran unos 7-9 meses después de la floración. Recoger selectivamente solo las cerezas rojas y maduras. Procesar (vía húmeda o seca) y secar los granos.`,
        maize: `1. Clima: Crece en una amplia gama de climas pero prospera en condiciones cálidas y soleadas (20-30°C).
2. Suelo: Prefiere suelos francos o franco-arenosos, bien drenados y fértiles con un pH entre 5.8 y 6.8.
3. Siembra: Sembrar las semillas a una profundidad de 2.5-5 cm. El espaciado depende de la variedad, pero típicamente es de 20-30 cm entre plantas en hileras.
4. Mantenimiento: Requiere una cantidad significativa de nitrógeno, por lo que se debe fertilizar adecuadamente. Asegurar un riego constante, especialmente durante la floración.
5. Control de Plagas/Enfermedades: Monitorear plagas como el gusano cogollero y enfermedades como el virus del rayado del maíz.
6. Cosecha: Listo para cosechar en 3-4 meses cuando las sedas se han secado y los granos están firmes. Se puede cosechar verde (para comer) o dejar que se seque en la planta.`
    }
};

export const locales = { en, es };

export type Translations = typeof en;
