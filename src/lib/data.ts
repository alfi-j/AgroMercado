

import type { IconType } from 'react-icons';
import { FaLeaf, FaRegCalendarAlt, FaSeedling, FaShoppingCart, FaDollarSign, FaWeightHanging, FaChartLine, FaRegUserCircle, FaSignOutAlt, FaSignInAlt, FaSync, FaArrowUp, FaArrowDown, FaRegClock, FaRegCalendarCheck, FaPercentage, FaPen, FaTrash, FaPlusCircle, FaBox, FaBriefcase, FaRegMap, FaHome, FaCog, FaMoon, FaRegListAlt, FaRegComments, FaRegSun, FaCloud, FaTint, FaTag, FaPaw, FaRegBuilding, FaTree, FaSmog, FaCarrot, FaMapMarkedAlt } from 'react-icons/fa';
import { GiChocolateBar, GiCoffeeBeans, GiCorn, GiCottonFlower, GiGrain, GiMeat, GiPalmTree, GiSugarCane, GiWheat, GiOrangeSlice, GiTomato } from 'react-icons/gi';
import { IoIosWater, IoMdResize, IoIosTrendingUp, IoIosTrendingDown, IoMdListBox, IoMdChatboxes } from 'react-icons/io';
import { BsGraphUp, BsBook, BsWallet2, BsCalendarDate, BsFillPersonFill } from 'react-icons/bs';
import { MdOutlineLocationOn, MdCategory, MdPriceChange, MdAccessTime, MdUpdate, MdTerrain } from 'react-icons/md';
import { CgSpinner } from 'react-icons/cg';


import agroGoodsData from '@/data/agro-goods.json';
import scheduleData from '@/data/schedule.json';
import usersData from '@/data/users.json';
import productsData from '@/data/products.json';
import ordersData from '@/data/orders.json';
import messagesData from '@/data/messages.json';
import reviewsData from '@/data/reviews.json';
import territoriesData from '@/data/territories.json';

export const ICONS: Record<string, IconType> = {
  Cocoa: GiChocolateBar,
  Coffee: GiCoffeeBeans,
  Maize: GiCorn,
  Wheat: GiWheat,
  Rice: GiGrain,
  Soybean: FaSeedling,
  Sugar: GiSugarCane,
  Cotton: GiCottonFlower,
  Orange: GiOrangeSlice,
  Tomato: GiTomato,
  "Live-Cattle": GiMeat,
  "Palm-Oil": GiPalmTree,
  Calendar: FaRegCalendarAlt,
  Leaf: FaLeaf,
  Bean: FaSeedling,
  Cloud: FaCloud,
  Citrus: GiOrangeSlice,
  Beef: GiMeat,
  Component: GiSugarCane,
  Palm: GiPalmTree,
  Territory: FaMapMarkedAlt,
  Field: MdTerrain,
};

// Pricing Dashboard Types
export interface PriceData {
  date: string;
  price: number;
}

export interface AgroGood {
  id: string;
  name: string;
  icon: keyof typeof ICONS;
  currentPrice: number;
  lastPrice: number;
  priceHistory: PriceData[];
  description: string;
}

// Marketplace Types
export interface User {
  id: string;
  role: 'farmer' | 'buyer';
  name: string;
  email: string;
  password?: string; // Should be handled securely on a real backend
  verified: boolean;
  location?: string;
}

export interface Product {
    id: string;
    ownerId: string;
    title: string;
    description: string;
    category: 'grain' | 'fruit' | 'vegetable' | 'livestock' | 'other';
    price: number;
    unit: string;
    quantity: number;
    location: string;
    coordinates?: [number, number]; // [latitude, longitude]
    images: string[];
    status: 'available' | 'unavailable';
    createdAt: string;
}

export interface Order {
    id: string;
    buyerId: string;
    items: {
        productId: string;
        quantity: number;
        price: number; // Price at time of order
    }[];
    total: number;
    status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
    deliveryMethod: 'pickup' | 'delivery';
    createdAt: string;
    updatedAt: string;
}

export interface Message {
    id: string;
    orderId: string;
    fromUserId: string;
    toUserId: string;
    content: string;
    timestamp: string;
    isRead: boolean;
}

export interface Review {
    id: string;
    orderId: string;
    productId: string;
    buyerId: string;
    rating: number; // 1-5
    comment: string;
    timestamp: string;
}

export interface ScheduleItem {
  id: string;
  date: string;
  task: string;
  category: 'Planting' | 'Maintenance' | 'Harvest' | 'Planning';
  cropId: string;
  icon: keyof typeof ICONS;
  productsUsed?: string;
  workDays?: number;
}

// Territory Map Types
export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Field {
  id: string;
  name: string;
  ownerId: string;
  center: Coordinates;
  area: number; // in hectares
  boundary: Coordinates[]; // polygon coordinates
  cropType?: string;
  plantingDate?: string;
  status: 'active' | 'inactive' | 'planned';
  sectors: Sector[];
  createdAt: string;
  updatedAt: string;
}

export interface Sector {
  id: string;
  fieldId: string;
  name: string;
  boundary: Coordinates[]; // polygon coordinates
  cropType?: string;
  plantingDate?: string;
  area: number; // in hectares
  status: 'active' | 'inactive' | 'planned';
  color: string; // hex color for map visualization
  notes?: string;
  createdAt: string;
  updatedAt: string;
}


// --- Data Fetching Functions ---

// Auth Functions
export const authenticateUser = (email: string, password: string): User | undefined => {
    const user = usersData.find(u => u.email.toLowerCase() === email.toLowerCase());
    // In a real app, you would compare a hashed password.
    // For this simulation, we'll do a direct comparison.
    if (user && user.password === password) {
        return user as User;
    }
    return undefined;
}


// Pricing Dashboard Functions
export const getAgroGoods = (): AgroGood[] => {
  return agroGoodsData.map(good => ({
    ...good,
    icon: good.icon as keyof typeof ICONS,
  }));
};

export const getAgroGoodById = (id: string): AgroGood | undefined => {
  const good = agroGoodsData.find((good) => good.id === id);
  if (good) {
    return { 
        ...good, 
        icon: good.icon as keyof typeof ICONS,
    };
  }
  return undefined;
};

export const getAveragePrice = (history: PriceData[]): number => {
    if (history.length === 0) return 0;
    const sum = history.reduce((acc, curr) => acc + curr.price, 0);
    return parseFloat((sum / history.length).toFixed(2));
}

export const getPriceChangePercentage = (current: number, last: number): number => {
    if (last === 0) return 0;
    const percentage = ((current - last) / last) * 100;
    return parseFloat(percentage.toFixed(2));
}

// Schedule Functions
export const getSchedule = (): ScheduleItem[] => {
    return scheduleData.map(item => ({
        ...item,
        icon: item.icon as keyof typeof ICONS,
        category: item.category as 'Planting' | 'Maintenance' | 'Harvest' | 'Planning'
    }));
};

// Marketplace Functions
export const getUsers = (): User[] => {
    // Exclude passwords when fetching all users
    return usersData.map(u => {
        const { password, ...user } = u;
        return user;
    }) as User[];
};
export const getProducts = (): Product[] => productsData as Product[];
export const getOrders = (): Order[] => ordersData as Order[];
export const getMessages = (): Message[] => messagesData as Message[];
export const getReviews = (): Review[] => reviewsData as Review[];

export const getProductById = (id: string): Product | undefined => {
    return productsData.find(p => p.id === id) as Product | undefined;
}

// Territory Map Functions
export const getFieldById = (id: string): Field | undefined => {
    return territoriesData.find(f => f.id === id) as Field | undefined;
}

export const getFieldsByOwner = (ownerId: string): Field[] => {
    return territoriesData.filter(f => f.ownerId === ownerId) as Field[];
}

export const calculateAreaFromBoundary = (boundary: Coordinates[]): number => {
    // Simple polygon area calculation (in square meters)
    if (boundary.length < 3) return 0;
    
    let area = 0;
    const n = boundary.length;
    
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        area += boundary[i].lng * boundary[j].lat;
        area -= boundary[j].lng * boundary[i].lat;
    }
    
    area = Math.abs(area) / 2;
    
    // Convert to hectares (1 hectare = 10,000 square meters)
    return area / 10000;
}

export const getReviewsForProduct = (productId: string): Review[] => {
    return reviewsData.filter(r => r.productId === productId) as Review[];
}

export const getSellerForProduct = (ownerId: string): User | undefined => {
    const user = usersData.find(u => u.id === ownerId);
    if (!user) return undefined;
    const { password, ...seller } = user;
    return seller as User;
}

// Coordinate utilities
export const isValidCoordinates = (coords: [number, number]): boolean => {
    const [lat, lng] = coords;
    return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

export const formatCoordinates = (coords: [number, number]): string => {
    const [lat, lng] = coords;
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
};
