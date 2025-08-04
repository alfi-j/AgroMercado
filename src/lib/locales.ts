

export type Locale = 'en' | 'es';

const en = {
    sidebar: {
        dashboard: 'Dashboard',
        schedule: 'Schedule',
        settings: 'Settings',
        moonCalendar: 'Moon Calendar',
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
            description: 'Adjust language, currency, and location settings.',
        },
        language: {
            label: 'Language',
            placeholder: 'Select language',
            english: 'English',
            spanish: 'Español (Latinoamérica)',
        },
        currency: {
            label: 'Currency',
            placeholder: 'Select currency',
            usd: 'USD ($) - US Dollar',
            ghs: 'GHS (₵) - Ghanaian Cedi',
            ngn: 'NGN (₦) - Nigerian Naira',
            brl: 'BRL (R$) - Brazilian Real',
        },
        country: {
            label: 'Country / Timezone',
            placeholder: 'Select country',
            countries: {
                'US-PT': 'United States (PT)',
                'NG': 'Nigeria',
                'GH': 'Ghana',
                'ES': 'Spain',
                'AR': 'Argentina',
                'BO': 'Bolivia',
                'BR': 'Brazil (Brasília)',
                'CL': 'Chile',
                'CO': 'Colombia',
                'CR': 'Costa Rica',
                'CU': 'Cuba',
                'DO': 'Dominican Republic',
                'EC': 'Ecuador',
                'SV': 'El Salvador',
                'GT': 'Guatemala',
                'HN': 'Honduras',
                'MX': 'Mexico',
                'NI': 'Nicaragua',
                'PA': 'Panama',
                'PY': 'Paraguay',
                'PE': 'Peru',
                'PR': 'Puerto Rico',
                'UY': 'Uruguay',
                'VE': 'Venezuela',
            }
        }
    },
    goods: {
        cocoa: 'Cocoa',
        coffee: 'Coffee',
        maize: 'Maize (Corn)',
        rice: 'Rice',
        soybean: 'Soybeans',
        sugar: 'Sugar',
        cotton: 'Cotton',
        'orange-juice': 'Orange Juice',
        'live-cattle': 'Live Cattle',
        'palm-oil': 'Palm Oil',
    },
    descriptions: {
        cocoa: 'A key ingredient for chocolate, grown primarily in tropical regions. Prices are volatile due to weather and global demand.',
        coffee: 'One of the world\'s most popular beverages. Arabica and Robusta are the two main varieties, with prices varying based on quality and origin.',
        maize: 'A staple food crop and a major source of animal feed and biofuel. Its market is influenced by energy prices and agricultural policies.',
        rice: 'The most widely consumed staple food for a large part of the world\'s human population, especially in Asia.',
        soybean: 'A species of legume native to East Asia, widely grown for its edible bean, which has numerous uses.',
        sugar: 'The generic name for sweet-tasting, soluble carbohydrates, many of which are used in food.',
        cotton: 'A soft, fluffy staple fiber that grows in a boll, or protective case, around the seeds of the cotton plants.',
        'orange-juice': 'A liquid extract of the orange tree fruit, produced by squeezing or reaming oranges.',
        'live-cattle': 'Refers to cattle that are sold for slaughter. Prices are a key indicator for the beef industry.',
        'palm-oil': 'An edible vegetable oil derived from the mesocarp of the fruit of the oil palms.',
    },
    schedule: {
        title: 'Crop Schedule',
        description: 'Your upcoming farming activities and reminders.',
        addTask: 'Add Task',
        editTask: 'Edit Task',
        deleteTask: 'Delete',
        taskDetails: {
            productsUsed: 'Products Used',
            workDays: 'Work Days',
        },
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
            products: {
                label: 'Products Used (optional)',
                placeholder: 'e.g., Fertilizer, Pesticide',
            },
            workDays: {
                label: 'Work Days (optional)',
                placeholder: 'e.g., 2.5',
            },
            save: 'Save Task',
            cancel: 'Cancel',
        },
        noTasks: {
            title: "No tasks scheduled",
            description: "Click 'Add Task' to plan your farming activities.",
        },
        deleteConfirmation: {
            title: "Are you sure?",
            description: "This action cannot be undone. This will permanently delete this scheduled task.",
            cancel: "Cancel",
            confirm: "Yes, delete",
        }
    },
    guides: {
        cocoa: `
**1. Optimal Climate & Environment:**

Cocoa thrives in humid, tropical regions within 20 degrees of the equator. It requires consistent high temperatures (21-32°C / 70-90°F), high humidity (70-80%), and ample, well-distributed rainfall (1,500-2,500 mm annually). It is traditionally grown under the shade of taller forest trees, which protects it from wind and direct sun.

**2. Soil Requirements:**

The ideal soil is deep, well-drained, and nutrient-rich. Loamy soils with a good mix of sand, silt, and clay are preferred. The soil should have a slightly acidic to neutral pH (6.0 to 7.5) and be high in organic matter.

**3. Propagation & Planting:**

Cocoa can be propagated from seeds or through vegetative methods like cuttings or budding. Plant during the rainy season to ensure adequate moisture. Spacing is typically 3x3 meters to 4x4 meters.

**4. Maintenance & Fertilization:**

Regularly remove weeds and prune trees to shape the canopy, improve air circulation, and remove dead or diseased branches. Apply a balanced fertilizer (e.g., NPK) tailored to the soil's nutrient profile, especially during early growth and pod development stages.

**5. Pest & Disease Control:**

Common threats include black pod disease (fungal) and capsid bugs. Integrated pest management, including regular monitoring, proper sanitation, and the use of approved fungicides and insecticides, is crucial for a healthy crop.

**6. Harvesting & Post-Harvest:**

Pods are ready for harvest 5-6 months after flowering, when they turn a specific color (yellow, orange, or red depending on the variety). Harvest mature pods using a sharp knife, taking care not to damage the tree. The beans are then fermented for several days and dried to develop their characteristic flavor.
`,
        coffee: `
**1. Climate & Altitude:**

Arabica coffee, the most common type, prefers high altitudes (600-2000 meters) with temperatures between 15-24°C (60-75°F). Robusta coffee can tolerate warmer climates and lower altitudes. Consistent rainfall followed by a dry season is ideal for flowering and bean development.

**2. Soil Characteristics:**

Coffee requires deep, fertile, and well-drained loamy soil. A slightly acidic pH (6.0-6.5) is optimal. The soil should be rich in organic matter to support healthy root development and nutrient uptake.

**3. Planting & Spacing:**

Coffee is best propagated from selected seeds (beans). Plant seedlings at the beginning of the rainy season to ensure they establish well. Spacing varies by variety and pruning system but is generally around 2.5 x 2.5 meters.

**4. Pruning & Maintenance:**

Annual pruning is essential to encourage new, fruit-bearing growth and maintain a manageable tree size. Applying mulch helps conserve soil moisture and suppress weeds. Use balanced fertilizers to replenish nutrients removed during harvest.

**5. Pest & Disease Management:**

Key threats include coffee leaf rust and the coffee berry borer. An integrated approach combining resistant varieties, biological controls, and judicious use of pesticides is the most effective strategy.

**6. Harvest & Processing:**

Berries (cherries) ripen about 7-9 months after flowering. For highest quality, selectively hand-pick only the ripe, red cherries. The beans must then be processed (using either the wet or dry method) and dried to the correct moisture level before storage or sale.
`,
        maize: `
**1. Climate & Conditions:**

Maize (corn) is highly adaptable but grows best in warm, sunny conditions with daytime temperatures between 20-30°C (68-86°F). It requires adequate moisture throughout its growing cycle, especially during the critical tasseling and silking (flowering) stages.

**2. Soil Preparation:**

Maize prefers well-drained, fertile loam or sandy loam soils. A pH between 5.8 and 6.8 is ideal. The soil should be tilled to create a fine seedbed, ensuring good root penetration and drainage.

**3. Planting Method:**

Sow seeds directly into the soil at a depth of 2.5-5 cm (1-2 inches). Spacing depends on the variety and intended use, but a typical configuration is 20-30 cm between plants in rows that are 75-90 cm apart.

**4. Nutrient & Water Management:**

Maize is a heavy feeder and requires significant nitrogen for optimal growth. Apply fertilizer based on soil tests, often in split applications (at planting and again when plants are knee-high). Consistent watering is crucial; drought stress during pollination can severely reduce yield.

**5. Weed & Pest Control:**

Effective weed control is vital, especially in the first few weeks after planting, to prevent competition for nutrients and light. Monitor for common pests like the fall armyworm and diseases such as maize streak virus. Use appropriate control measures as needed.

**6. Harvesting:**

Maize is ready for harvest approximately 3-4 months after planting. For fresh consumption (sweet corn), harvest when the silks have dried and turned brown, and kernels are plump and milky. For grain, allow the plant and ears to dry completely in the field before harvesting.
`
    },
    moonCalendar: {
        title: 'Moon Phase Calendar',
        description: 'Track the lunar cycle to help with planting and harvesting.',
        legendTitle: 'Moon Phase Legend',
        legendDescription: 'The key phases of the moon for the month.',
        growingInsight: 'Growing Insight',
        illumination: 'Illumination',
        phases: {
            newMoon: 'New Moon',
            waxingCrescent: 'Waxing Crescent',
            firstQuarter: 'First Quarter',
            waxingGibbous: 'Waxing Gibbous',
            fullMoon: 'Full Moon',
            waningGibbous: 'Waning Gibbous',
            lastQuarter: 'Last Quarter',
            waningCrescent: 'Waning Crescent',
        },
        insights: {
            default: {
                newMoon: 'Good for planting leafy crops that produce seeds outside the fruit, like maize, cabbage, and spinach.',
                waxingCrescent: 'Excellent time to plant annuals that produce fruit with seeds inside, such as beans, melons, squash, and tomatoes.',
                firstQuarter: 'Strong growth period for above-ground crops. Good for applying organic fertilizers.',
                waxingGibbous: 'Less ideal for planting. Good time to apply liquid fertilizers and for pruning to encourage growth.',
                fullMoon: 'Best time for planting root crops like potatoes, yucca, carrots, and onions. High soil moisture promotes germination.',
                waningGibbous: 'Good for perennials, bulbs, and transplanting. Also a good time for harvesting for storage.',
                lastQuarter: 'A resting period. Ideal for soil preparation, cultivation, weeding, and pest control. Avoid planting.',
                waningCrescent: 'Focus on clearing beds, turning compost, and eliminating pests. Do not plant or transplant during this phase.',
            },
            'MX': {
                newMoon: 'Ideal for planting maize, beans, and chiles. The high soil moisture benefits germination.',
                waxingCrescent: 'Excellent for planting fruit-bearing plants like tomatoes, tomatillos, and squash.',
                firstQuarter: 'Strong growth period. A good time to apply organic fertilizers to your agave fields.',
                waxingGibbous: 'Good time for pruning fruit trees like mango and avocado to encourage growth.',
                fullMoon: 'Best time for planting root crops like potatoes, jicama, and sweet potatoes.',
                waningGibbous: 'Good time for transplanting agave and other perennials.',
                lastQuarter: 'A resting period. Perfect for weeding your milpa and controlling pests.',
                waningCrescent: 'Focus on preparing land for the next cycle. Avoid planting.',
            },
            'CO': {
                newMoon: 'Perfect time to plant leafy greens and aromatic herbs in the Cundiboyacense highlands.',
                waxingCrescent: 'Excellent for sowing fruit plants like lulo, passion fruit, and beans.',
                firstQuarter: 'Great for applying fertilizers to coffee plantations to boost growth.',
                waxingGibbous: 'A good time for formative pruning of fruit trees and coffee plants.',
                fullMoon: 'Ideal for planting tubers and roots such as potatoes, arracacha, and yucca.',
                waningGibbous: 'Good for transplanting coffee seedlings and other perennial crops.',
                lastQuarter: 'Resting phase. Dedicate time to weed control in potato and vegetable crops.',
                waningCrescent: 'Time to prepare soil, manage compost, and perform pest control tasks.',
            },
            'BR': {
                newMoon: 'Optimal for planting leafy vegetables like lettuce and cabbage, and also for maize.',
                waxingCrescent: 'Favorable for planting fruit-bearing crops like tomatoes, beans, and squash.',
                firstQuarter: 'Excellent period for applying organic fertilizer to your coffee and citrus groves.',
                waxingGibbous: 'Good for pruning to stimulate growth in fruit trees.',
                fullMoon: 'The best time to plant root vegetables such as cassava (mandioca) and potatoes.',
                waningGibbous: 'Good for transplanting seedlings of fruit trees and perennial crops.',
                lastQuarter: 'A time for rest and maintenance. Focus on weeding and pest control.',
                waningCrescent: 'Focus on soil preparation and management of agricultural waste.',
            },
            'AR': {
                newMoon: 'Ideal for planting leafy vegetables like spinach and lettuce in the Pampas region.',
                waxingCrescent: 'Excellent for planting fruit crops like tomatoes, peppers, and squash.',
                firstQuarter: 'Good time to fertilize wheat and soybean crops to promote vigorous growth.',
                waxingGibbous: 'Good for pruning grapevines in the Mendoza region to improve grape quality.',
                fullMoon: 'Best time to plant potatoes and other root vegetables.',
                waningGibbous: 'Favorable for transplanting fruit trees and viticultural plants.',
                lastQuarter: 'Resting period. Good for soil management and pest control in extensive crops.',
                waningCrescent: 'Devote time to preparing the land for the next sowing season.',
            },
        },
        errors: {
            title: 'Error',
            apiError: 'API error',
            unknownApiError: 'Unknown API error',
            generic: 'Could not retrieve moon data. Please try again later.'
        }
    },
};

const es: typeof en = {
    sidebar: {
        dashboard: 'Tablero',
        schedule: 'Agenda',
        settings: 'Configuración',
        moonCalendar: 'Calendario Lunar',
    },
    dashboard: {
        title: 'Tablero de Mercado',
        description: 'Precios en tiempo real de los principales productos agrícolas.',
        refresh: 'Actualizar Precios',
        refreshing: 'Actualizando...',
        vsLastPrice: 'vs precio anterior',
    },
    product: {
        currentPrice: 'Precio Actual',
        fromLastPrice: 'desde el precio anterior',
        thirtyDayAverage: 'Promedio de 30 Días',
        thirtyDayAverageDesc: 'Precio promedio del último mes',
        thirtyDayTrend: 'Tendencia de Precios de 30 Días',
        thirtyDayTrendDesc: 'Fluctuación de precios en los últimos 30 días. Todos los precios están en USD y se convierten a su moneda local.',
        price: 'Precio',
        growingGuide: 'Guía de Cultivo',
        growingGuideDesc: 'Una guía completa para cultivar este producto.',
        generateGuide: 'Generar Guía',
        guideError: 'No se pudo generar la guía. Por favor, inténtelo de nuevo.',
    },
    settings: {
        title: 'Configuración',
        description: 'Personaliza la experiencia de tu aplicación.',
        preferences: {
            title: 'Preferencias',
            description: 'Ajusta la configuración de idioma, moneda y ubicación.',
        },
        language: {
            label: 'Idioma',
            placeholder: 'Seleccionar idioma',
            english: 'English',
            spanish: 'Español (Latinoamérica)',
        },
        currency: {
            label: 'Moneda',
            placeholder: 'Seleccionar moneda',
            usd: 'USD ($) - Dólar estadounidense',
            ghs: 'GHS (₵) - Cedi ghanés',
            ngn: 'NGN (₦) - Naira nigeriana',
            brl: 'BRL (R$) - Real brasileño',
        },
        country: {
            label: 'País / Zona Horaria',
            placeholder: 'Seleccionar país',
            countries: {
                'US-PT': 'Estados Unidos (PT)',
                'NG': 'Nigeria',
                'GH': 'Ghana',
                'ES': 'España',
                'AR': 'Argentina',
                'BO': 'Bolivia',
                'BR': 'Brasil (Brasilia)',
                'CL': 'Chile',
                'CO': 'Colombia',
                'CR': 'Costa Rica',
                'CU': 'Cuba',
                'DO': 'República Dominicana',
                'EC': 'Ecuador',
                'SV': 'El Salvador',
                'GT': 'Guatemala',
                'HN': 'Honduras',
                'MX': 'México',
                'NI': 'Nicaragua',
                'PA': 'Panamá',
                'PY': 'Paraguay',
                'PE': 'Perú',
                'PR': 'Puerto Rico',
                'UY': 'Uruguay',
                'VE': 'Venezuela',
            }
        }
    },
    goods: {
        cocoa: 'Cacao',
        coffee: 'Café',
        maize: 'Maíz',
        rice: 'Arroz',
        soybean: 'Soja',
        sugar: 'Azúcar',
        cotton: 'Algodón',
        'orange-juice': 'Jugo de Naranja',
        'live-cattle': 'Ganado en Pie',
        'palm-oil': 'Aceite de Palma',
    },
    descriptions: {
        cocoa: 'Un ingrediente clave para el chocolate, cultivado principalmente en regiones tropicales. Los precios son volátiles debido al clima y la demanda mundial.',
        coffee: 'Una de las bebidas más populares del mundo. Arábica y Robusta son las dos variedades principales, con precios que varían según la calidad y el origen.',
        maize: 'Un cultivo alimenticio básico y una fuente importante de alimento para animales y biocombustible. Su mercado está influenciado por los precios de la energía y las políticas agrícolas.',
        rice: 'El alimento básico más consumido por una gran parte de la población humana mundial, especialmente en Asia.',
        soybean: 'Una especie de leguminosa nativa del este de Asia, ampliamente cultivada por su frijol comestible, que tiene numerosos usos.',
        sugar: 'El nombre genérico para los carbohidratos solubles de sabor dulce, muchos de los cuales se utilizan en la alimentación.',
        cotton: 'Una fibra suave y esponjosa que crece en una cápsula protectora alrededor de las semillas de las plantas de algodón.',
        'orange-juice': 'Un extracto líquido del fruto del naranjo, producido al exprimir o estrujar naranjas.',
        'live-cattle': 'Se refiere al ganado que se vende para el sacrificio. Los precios son un indicador clave para la industria de la carne de res.',
        'palm-oil': 'Un aceite vegetal comestible derivado del mesocarpio del fruto de las palmas de aceite.',
    },
    schedule: {
        title: 'Agenda de Cultivo',
        description: 'Tus próximas actividades agrícolas y recordatorios.',
        addTask: 'Añadir Tarea',
        editTask: 'Editar Tarea',
        deleteTask: 'Eliminar',
        taskDetails: {
            productsUsed: 'Productos Utilizados',
            workDays: 'Días de Trabajo',
        },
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
            products: {
                label: 'Productos Utilizados (opcional)',
                placeholder: 'Ej: Fertilizante, Pesticida',
            },
            workDays: {
                label: 'Días de Trabajo (opcional)',
                placeholder: 'Ej: 2.5',
            },
            save: 'Guardar Tarea',
            cancel: 'Cancelar',
        },
        noTasks: {
            title: "No hay tareas programadas",
            description: "Haz clic en 'Añadir Tarea' para planificar tus actividades agrícolas.",
        },
        deleteConfirmation: {
            title: "¿Estás seguro?",
            description: "Esta acción no se puede deshacer. Esto eliminará permanentemente esta tarea programada.",
            cancel: "Cancelar",
            confirm: "Sí, eliminar",
        }
    },
    guides: {
        cocoa: `
**1. Clima y Ambiente Óptimos:**

El cacao prospera en regiones tropicales húmedas dentro de los 20 grados del ecuador. Requiere altas temperaturas constantes (21-32°C / 70-90°F), alta humedad (70-80%) y lluvias abundantes y bien distribuidas (1,500-2,500 mm anuales). Tradicionalmente se cultiva bajo la sombra de árboles forestales más altos, lo que lo protege del viento y el sol directo.

**2. Requisitos del Suelo:**

El suelo ideal es profundo, bien drenado y rico en nutrientes. Se prefieren los suelos francos con una buena mezcla de arena, limo y arcilla. El suelo debe tener un pH ligeramente ácido a neutro (6.0 a 7.5) y un alto contenido de materia orgánica.

**3. Propagación y Siembra:**

El cacao se puede propagar a partir de semillas o mediante métodos vegetativos como esquejes o injertos. Plante durante la temporada de lluvias para asegurar una humedad adecuada. El espaciado suele ser de 3x3 a 4x4 metros.

**4. Mantenimiento y Fertilización:**

Elimine regularmente las malas hierbas y pode los árboles para dar forma a la copa, mejorar la circulación del aire y eliminar ramas muertas o enfermas. Aplique un fertilizante balanceado (por ejemplo, NPK) adaptado al perfil de nutrientes del suelo, especialmente durante las etapas iniciales de crecimiento y desarrollo de las mazorcas.

**5. Control de Plagas y Enfermedades:**

Las amenazas comunes incluyen la enfermedad de la mazorca negra (fúngica) y los insectos cápsidos (monalonion). Un manejo integrado de plagas, que incluye monitoreo regular, saneamiento adecuado y el uso de fungicidas e insecticidas aprobados, es crucial para un cultivo saludable.

**6. Cosecha y Post-Cosecha:**

Las mazorcas están listas para la cosecha de 5 a 6 meses después de la floración, cuando adquieren un color específico (amarillo, naranja o rojo según la variedad). Coseche las mazorcas maduras con un cuchillo afilado, teniendo cuidado de no dañar el árbol. Luego, los granos se fermentan durante varios días y se secan para desarrollar su sabor característico.
`,
        coffee: `
**1. Clima y Altitud:**

El café Arábica, el tipo más común, prefiere altitudes elevadas (600-2000 metros) con temperaturas entre 15-24°C (60-75°F). El café Robusta puede tolerar climas más cálidos y altitudes más bajas. Una lluvia constante seguida de una estación seca es ideal para la floración y el desarrollo del grano.

**2. Características del Suelo:**

El café requiere un suelo franco, profundo, fértil y bien drenado. Un pH ligeramente ácido (6.0-6.5) es óptimo. El suelo debe ser rico en materia orgánica para favorecer un desarrollo radicular saludable y la absorción de nutrientes.

**3. Siembra y Espaciado:**

El café se propaga mejor a partir de semillas (granos) seleccionadas. Plante las plántulas al comienzo de la temporada de lluvias para asegurar que se establezcan bien. El espaciado varía según la variedad y el sistema de poda, pero generalmente es de alrededor de 2.5 x 2.5 metros.

**4. Poda y Mantenimiento:**

La poda anual es esencial para fomentar un nuevo crecimiento fructífero y mantener un tamaño de árbol manejable. La aplicación de mulch (cobertura) ayuda a conservar la humedad del suelo y a suprimir las malas hierbas. Use fertilizantes balanceados para reponer los nutrientes eliminados durante la cosecha.

**5. Manejo de Plagas y Enfermedades:**

Las principales amenazas incluyen la roya de la hoja del café y el barrenador del grano de café (broca). Un enfoque integrado que combine variedades resistentes, controles biológicos y el uso juicioso de pesticidas es la estrategia más efectiva.

**6. Cosecha y Procesamiento:**

Las bayas (cerezas) maduran entre 7 y 9 meses después de la floración. Para obtener la más alta calidad, recolecte a mano solo las cerezas rojas y maduras. Luego, los granos deben procesarse (usando el método húmedo o seco) y secarse hasta el nivel de humedad correcto antes de su almacenamiento o venta.
`,
        maize: `
**1. Clima y Condiciones:**

El maíz es muy adaptable pero crece mejor en condiciones cálidas y soleadas con temperaturas diurnas entre 20-30°C (68-86°F). Requiere una humedad adecuada durante todo su ciclo de crecimiento, especialmente durante las etapas críticas de la floración (aparición del "jilote" y los "pelos de elote").

**2. Preparación del Suelo:**

El maíz prefiere suelos francos o franco-arenosos, fértiles y bien drenados. Un pH entre 5.8 y 6.8 es ideal. El suelo debe labrarse para crear una cama de siembra fina, asegurando una buena penetración de las raíces y drenaje.

**3. Método de Siembra:**

Siembre las semillas directamente en el suelo a una profundidad de 2.5-5 cm (1-2 pulgadas). El espaciado depende de la variedad y el uso previsto, pero una configuración típica es de 20-30 cm entre plantas en hileras separadas por 75-90 cm.

**4. Manejo de Nutrientes y Agua:**

El maíz es un gran consumidor de nutrientes y requiere una cantidad significativa de nitrógeno para un crecimiento óptimo. Aplique fertilizante según los análisis del suelo, a menudo en aplicaciones divididas (en la siembra y nuevamente cuando las plantas llegan a la altura de la rodilla). El riego constante es crucial; el estrés por sequía durante la polinización puede reducir gravemente el rendimiento.

**5. Control de Malezas y Plagas:**

Un control eficaz de las malezas es vital, especialmente en las primeras semanas después de la siembra, para evitar la competencia por nutrientes y luz. Monitoree plagas comunes como el gusano cogollero y enfermedades como el virus del rayado del maíz. Use las medidas de control apropiadas según sea necesario.

**6. Cosecha:**

El maíz está listo para la cosecha aproximadamente 3-4 meses después de la siembra. Para consumo fresco (elote), coseche cuando los "pelos" se hayan secado y vuelto marrones, y los granos estén regordetes y lechosos. Para grano, deje que la planta y las mazorcas se sequen por completo en el campo antes de cosechar.
`
    },
    moonCalendar: {
        title: 'Calendario de Fases Lunares',
        description: 'Sigue el ciclo lunar para la siembra y la cosecha.',
        legendTitle: 'Leyenda de Fases Lunares',
        legendDescription: 'Las fases clave de la luna para el mes.',
        growingInsight: 'Consejo de Cultivo',
        illumination: 'Iluminación',
        phases: {
            newMoon: 'Luna Nueva',
            waxingCrescent: 'Luna Creciente',
            firstQuarter: 'Cuarto Creciente',
            waxingGibbous: 'Gibosa Creciente',
            fullMoon: 'Luna Llena',
            waningGibbous: 'Gibosa Menguante',
            lastQuarter: 'Cuarto Menguante',
            waningCrescent: 'Luna Menguante',
        },
        insights: {
            default: {
                newMoon: 'Ideal para sembrar cultivos de hoja que producen semillas por fuera del fruto, como maíz, repollo y espinaca.',
                waxingCrescent: 'Excelente momento para sembrar plantas anuales que producen su fruto con semillas adentro, como frijoles, melones, calabazas y tomates.',
                firstQuarter: 'Período de fuerte crecimiento para los cultivos sobre la tierra. Bueno para aplicar fertilizantes orgánicos.',
                waxingGibbous: 'Menos ideal para la siembra. Buen momento para aplicar fertilizantes líquidos y para la poda para fomentar el crecimiento.',
                fullMoon: 'El mejor momento para sembrar cultivos de raíz como papas, yuca, zanahorias y cebollas. La alta humedad del suelo promueve la germinación.',
                waningGibbous: 'Bueno para plantas perennes, bulbos y trasplantes. También es un buen momento para cosechar para el almacenamiento.',
                lastQuarter: 'Un período de descanso. Ideal para la preparación del suelo, el cultivo, el deshierbe y el control de plagas. Evitar la siembra.',
                waningCrescent: 'Concéntrese en limpiar bancales, voltear el compost y eliminar plagas. No siembre ni trasplante durante esta fase.',
            },
            'MX': {
                newMoon: 'Ideal para sembrar maíz, frijol y chile. La humedad del suelo favorece la germinación.',
                waxingCrescent: 'Excelente para la siembra de plantas de fruto como jitomate, tomatillo y calabaza.',
                firstQuarter: 'Fuerte período de crecimiento. Buen momento para aplicar fertilizantes orgánicos a tus agaves.',
                waxingGibbous: 'Buen momento para la poda de árboles frutales como mango y aguacate para incentivar el crecimiento.',
                fullMoon: 'La mejor época para la siembra de tubérculos como papa, jícama y camote.',
                waningGibbous: 'Buen momento para el trasplante de agaves y otras plantas perennes.',
                lastQuarter: 'Período de descanso. Perfecto para el deshierbe de la milpa y control de plagas.',
                waningCrescent: 'Enfóquese en preparar la tierra para el siguiente ciclo. Evite la siembra.',
            },
            'CO': {
                newMoon: 'Perfecto para sembrar hortalizas de hoja y hierbas aromáticas en el altiplano cundiboyacense.',
                waxingCrescent: 'Excelente para la siembra de plantas de fruto como lulo, maracuyá y fríjol.',
                firstQuarter: 'Ideal para la fertilización de cafetales para impulsar el crecimiento.',
                waxingGibbous: 'Buen momento para la poda de formación en árboles frutales y cafetos.',
                fullMoon: 'Ideal para la siembra de tubérculos y raíces como papa, arracacha y yuca.',
                waningGibbous: 'Bueno para el trasplante de plántulas de café y otros cultivos perennes.',
                lastQuarter: 'Fase de descanso. Dedique al control de malezas en cultivos de papa y hortalizas.',
                waningCrescent: 'Momento de preparar suelos, manejar compost y realizar labores de control de plagas.',
            },
            'BR': {
                newMoon: 'Óptimo para la siembra de hortalizas de hoja como lechuga y repollo, y también para el maíz (milho).',
                waxingCrescent: 'Favorable para la siembra de cultivos de fruto como tomate, frijol (feijão) y calabaza.',
                firstQuarter: 'Excelente período para aplicar abono orgánico a cafetales y plantaciones de cítricos.',
                waxingGibbous: 'Bueno para la poda de crecimiento en árboles frutales.',
                fullMoon: 'La mejor época para plantar raíces como la yuca (mandioca) y la papa (batata).',
                waningGibbous: 'Bueno para el trasplante de mudas de árboles frutales y cultivos perennes.',
                lastQuarter: 'Momento de descanso y mantenimiento. Enfóquese en el control de malezas y plagas.',
                waningCrescent: 'Enfóquese en la preparación del suelo y el manejo de residuos agrícolas.',
            },
            'AR': {
                newMoon: 'Ideal para la siembra de hortalizas de hoja como espinaca y lechuga en la región pampeana.',
                waxingCrescent: 'Excelente para la siembra de cultivos de fruto como tomate, pimiento y zapallo.',
                firstQuarter: 'Buen momento para fertilizar cultivos de trigo y soja para promover un crecimiento vigoroso.',
                waxingGibbous: 'Bueno para la poda de vides en la región de Mendoza para mejorar la calidad de la uva.',
                fullMoon: 'La mejor época para sembrar papa y otras hortalizas de raíz.',
                waningGibbous: 'Favorable para el trasplante de árboles frutales y plantas vitícolas.',
                lastQuarter: 'Período de descanso. Bueno para el manejo del suelo y control de plagas en cultivos extensivos.',
                waningCrescent: 'Dedique tiempo a la preparación de la tierra para la próxima siembra.',
            },
        },
        errors: {
            title: 'Error',
            apiError: 'Error de API',
            unknownApiError: 'Error de API desconocido',
            generic: 'No se pudieron recuperar los datos de la luna. Por favor, inténtelo de nuevo más tarde.'
        }
    },
};

export const locales = { en, es };

export type Translations = typeof en;

    
