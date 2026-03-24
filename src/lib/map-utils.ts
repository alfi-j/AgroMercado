// Geocoding utilities using Nominatim OpenStreetMap API
import axios from 'axios';

export interface SearchResult {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  boundingbox: [string, string, string, string];
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface RecentSearch {
  id: string;
  displayName: string;
  coordinates: Coordinates;
  timestamp: number;
}

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';
const SEARCH_LIMIT = 10;
const RECENT_SEARCHES_KEY = 'recent-location-searches';
const MAX_RECENT_SEARCHES = 5;

/**
 * Search for locations using Nominatim API
 */
export async function searchLocations(query: string): Promise<SearchResult[]> {
  if (!query.trim()) {
    return [];
  }

  try {
    const response = await axios.get(`${NOMINATIM_BASE_URL}/search`, {
      params: {
        q: query,
        format: 'json',
        limit: SEARCH_LIMIT,
        addressdetails: 1,
      },
      headers: {
        'User-Agent': 'AgroMercado-App/1.0'
      },
      timeout: 5000
    });

    // Validate response structure
    if (!Array.isArray(response.data)) {
      throw new Error('Invalid response format from geocoding service');
    }

    return response.data;
  } catch (error) {
    console.error('Geocoding search failed:', error);
    
    // Handle different types of errors
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('Search request timed out. Please try again.');
      } else if (error.response?.status === 403) {
        throw new Error('Geocoding service temporarily unavailable. Please try again later.');
      } else if (error.response?.status === 429) {
        throw new Error('Too many requests. Please wait a moment before trying again.');
      } else if (!error.response) {
        throw new Error('Network error. Please check your internet connection.');
      }
    }
    
    throw new Error('Failed to search locations. Please try again.');
  }
}

/**
 * Reverse geocode coordinates to get location name
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const response = await axios.get(`${NOMINATIM_BASE_URL}/reverse`, {
      params: {
        lat,
        lon: lng,
        format: 'json',
      },
      headers: {
        'User-Agent': 'AgroMercado-App/1.0'
      },
      timeout: 5000
    });

    // Validate response
    if (!response.data || typeof response.data !== 'object') {
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }

    return response.data.display_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  } catch (error) {
    console.error('Reverse geocoding failed:', error);
    
    // Handle different error types gracefully
    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        console.warn('Reverse geocoding timed out, using coordinates instead');
      } else if (error.response?.status === 403 || error.response?.status === 429) {
        console.warn('Geocoding service rate limited, using coordinates instead');
      } else if (!error.response) {
        console.warn('Network error during reverse geocoding, using coordinates instead');
      }
    }
    
    // Fallback to coordinates
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }
}

/**
 * Validate coordinate ranges
 */
export function validateCoordinates(lat: number, lng: number): { isValid: boolean; error?: string } {
  if (isNaN(lat) || isNaN(lng)) {
    return { isValid: false, error: 'Coordinates must be valid numbers' };
  }

  if (lat < -90 || lat > 90) {
    return { isValid: false, error: 'Latitude must be between -90 and 90' };
  }

  if (lng < -180 || lng > 180) {
    return { isValid: false, error: 'Longitude must be between -180 and 180' };
  }

  return { isValid: true };
}

/**
 * Format coordinates for display
 */
export function formatCoordinates(lat: number, lng: number): string {
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}

/**
 * Parse coordinate string (supports various formats)
 */
export function parseCoordinates(input: string): { lat: number; lng: number } | null {
  // Remove extra spaces and commas
  const cleanInput = input.replace(/\s+/g, ' ').trim();
  
  // Try different parsing patterns
  const patterns = [
    // Decimal degrees: 40.7128, -74.0060
    /^(-?\d+\.?\d*)[,\s]+(-?\d+\.?\d*)$/,
    // Degrees minutes seconds: 40°42'46"N 74°00'22"W
    /^(\d+)°(\d+)'([\d.]+)"([NS])\s+(\d+)°(\d+)'([\d.]+)"([EW])$/i,
    // Degrees decimal minutes: 40°42.767'N 74°00.367'W
    /^(\d+)°([\d.]+)'([NS])\s+(\d+)°([\d.]+)'([EW])$/i
  ];

  for (const pattern of patterns) {
    const match = cleanInput.match(pattern);
    if (match) {
      try {
        if (pattern.source.includes('°')) {
          // DMS or DDM format
          return parseDMSorDDM(match);
        } else {
          // Decimal degrees
          const lat = parseFloat(match[1]);
          const lng = parseFloat(match[2]);
          if (validateCoordinates(lat, lng).isValid) {
            return { lat, lng };
          }
        }
      } catch (e) {
        continue;
      }
    }
  }

  return null;
}

function parseDMSorDDM(match: RegExpMatchArray): { lat: number; lng: number } {
  if (match.length === 9) {
    // DMS format
    const latDeg = parseInt(match[1]);
    const latMin = parseInt(match[2]);
    const latSec = parseFloat(match[3]);
    const latDir = match[4].toUpperCase();
    
    const lngDeg = parseInt(match[5]);
    const lngMin = parseInt(match[6]);
    const lngSec = parseFloat(match[7]);
    const lngDir = match[8].toUpperCase();

    let lat = latDeg + latMin/60 + latSec/3600;
    let lng = lngDeg + lngMin/60 + lngSec/3600;

    if (latDir === 'S') lat = -lat;
    if (lngDir === 'W') lng = -lng;

    return { lat, lng };
  } else if (match.length === 7) {
    // DDM format
    const latDeg = parseInt(match[1]);
    const latMin = parseFloat(match[2]);
    const latDir = match[3].toUpperCase();
    
    const lngDeg = parseInt(match[4]);
    const lngMin = parseFloat(match[5]);
    const lngDir = match[6].toUpperCase();

    let lat = latDeg + latMin/60;
    let lng = lngDeg + lngMin/60;

    if (latDir === 'S') lat = -lat;
    if (lngDir === 'W') lng = -lng;

    return { lat, lng };
  }
  
  throw new Error('Invalid coordinate format');
}

/**
 * Save recent search to localStorage
 */
export function saveRecentSearch(search: SearchResult): void {
  try {
    const recent = getRecentSearches();
    const newSearch: RecentSearch = {
      id: `${search.place_id}-${Date.now()}`,
      displayName: search.display_name,
      coordinates: {
        lat: parseFloat(search.lat),
        lng: parseFloat(search.lon)
      },
      timestamp: Date.now()
    };

    // Remove duplicates and add new search
    const filtered = recent.filter(item => 
      item.displayName !== search.display_name
    );
    const updated = [newSearch, ...filtered].slice(0, MAX_RECENT_SEARCHES);

    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to save recent search:', error);
  }
}

/**
 * Get recent searches from localStorage
 */
export function getRecentSearches(): RecentSearch[] {
  try {
    const stored = localStorage.getItem(RECENT_SEARCHES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load recent searches:', error);
    return [];
  }
}

/**
 * Clear recent searches
 */
export function clearRecentSearches(): void {
  try {
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch (error) {
    console.error('Failed to clear recent searches:', error);
  }
}

/**
 * Preset locations for quick access
 */
export const PRESET_LOCATIONS: Array<{
  name: string;
  coordinates: Coordinates;
  description?: string;
}> = [
  {
    name: 'New York, USA',
    coordinates: { lat: 40.7128, lng: -74.0060 },
    description: 'Manhattan, New York'
  },
  {
    name: 'London, UK',
    coordinates: { lat: 51.5074, lng: -0.1278 },
    description: 'Central London'
  },
  {
    name: 'Tokyo, Japan',
    coordinates: { lat: 35.6762, lng: 139.6503 },
    description: 'Central Tokyo'
  },
  {
    name: 'Sydney, Australia',
    coordinates: { lat: -33.8688, lng: 151.2093 },
    description: 'Sydney CBD'
  },
  {
    name: 'Paris, France',
    coordinates: { lat: 48.8566, lng: 2.3522 },
    description: 'Central Paris'
  }
];