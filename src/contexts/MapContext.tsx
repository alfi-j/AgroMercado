"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Field, Sector, Coordinates } from '@/lib/data';
import { SearchResult } from '@/lib/map-utils';
import { useSettings } from './SettingsContext';

interface MapViewState {
  center: Coordinates;
  zoom: number;
}

interface DrawingState {
  isDrawing: boolean;
  drawMode: 'marker' | 'polygon' | 'rectangle' | null;
}

interface MapContextType {
  // View state
  mapView: MapViewState;
  setMapView: (view: MapViewState) => void;
  
  // Drawing state
  drawing: DrawingState;
  setDrawing: (drawing: DrawingState) => void;
  
  // Selected items
  selectedField: Field | null;
  setSelectedField: (field: Field | null) => void;
  
  selectedSector: Sector | null;
  setSelectedSector: (sector: Sector | null) => void;
  
  // Territory data
  fields: Field[];
  setFields: (fields: Field[]) => void;
  
  addField: (field: Omit<Field, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateField: (id: string, updates: Partial<Field>) => void;
  deleteField: (id: string) => void;
  
  addSector: (fieldId: string, sector: Omit<Sector, 'id' | 'fieldId' | 'createdAt' | 'updatedAt'>) => void;
  updateSector: (id: string, updates: Partial<Sector>) => void;
  deleteSector: (id: string) => void;
  
  // Utility functions
  calculateTotalArea: () => number;
  getFieldArea: (fieldId: string) => number;
  
  // Location search and positioning
  searchLocations: (query: string) => Promise<SearchResult[]>;
  setPosition: (coordinates: Coordinates) => void;
  getCurrentLocation: () => Promise<Coordinates>;
  recentSearches: SearchResult[];
  addRecentSearch: (search: SearchResult) => void;
  clearRecentSearches: () => void;
}

const MapContext = createContext<MapContextType | undefined>(undefined);

export const MapProvider = ({ children }: { children: ReactNode }) => {
  const { settings } = useSettings();
  
  // Get default coordinates based on settings country
  const getDefaultCoordinates = () => {
    if (!settings?.country?.code) {
      return { lat: -0.1807, lng: -78.4678 }; // Default to Ecuador (Quito)
    }
    
    const coordinates: Record<string, Coordinates> = {
      'US-PT': { lat: 34.0522, lng: -118.2437 },
      'NG': { lat: 9.0820, lng: 8.6753 },
      'GH': { lat: 7.9465, lng: -1.0232 },
      'ES': { lat: 40.4637, lng: -3.7492 },
      'AR': { lat: -34.6037, lng: -58.3816 },
      'BO': { lat: -16.5000, lng: -68.1500 },
      'BR': { lat: -15.7975, lng: -47.8919 },
      'CL': { lat: -33.4489, lng: -70.6693 },
      'CO': { lat: 4.7110, lng: -74.0721 },
      'CR': { lat: 9.9333, lng: -84.0833 },
      'CU': { lat: 23.1136, lng: -82.3666 },
      'DO': { lat: 18.4861, lng: -69.9312 },
      'EC': { lat: -0.1807, lng: -78.4678 },
      'SV': { lat: 13.6929, lng: -89.2182 },
      'GT': { lat: 14.6349, lng: -90.5069 },
      'HN': { lat: 14.0723, lng: -87.1921 },
      'MX': { lat: 19.4326, lng: -99.1332 },
      'NI': { lat: 12.1150, lng: -86.2362 },
      'PA': { lat: 8.9824, lng: -79.5199 },
      'PY': { lat: -25.2637, lng: -57.5759 },
      'PE': { lat: -12.0464, lng: -77.0428 },
      'PR': { lat: 18.4655, lng: -66.1057 },
      'UY': { lat: -34.9011, lng: -56.1645 },
      'VE': { lat: 10.4806, lng: -66.9036 },
    };
    
    return coordinates[settings.country.code] || { lat: -0.1807, lng: -78.4678 };
  };
  
  const [mapView, setMapView] = useState<MapViewState>({
    center: getDefaultCoordinates(),
    zoom: 13 // Higher zoom level optimized for small to medium territory mapping
  });
  
  const [drawing, setDrawing] = useState<DrawingState>({
    isDrawing: false,
    drawMode: null
  });
  
  const [selectedField, setSelectedField] = useState<Field | null>(null);
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [fields, setFields] = useState<Field[]>([]);
  const [recentSearches, setRecentSearches] = useState<SearchResult[]>([]);

  // Load initial data
  useEffect(() => {
    try {
      const savedFields = localStorage.getItem('agroMarketFields');
      if (savedFields) {
        setFields(JSON.parse(savedFields));
      }
    } catch (error) {
      console.error('Failed to load fields from localStorage:', error);
    }
  }, []);

  // Save fields to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('agroMarketFields', JSON.stringify(fields));
    } catch (error) {
      console.error('Failed to save fields to localStorage:', error);
    }
  }, [fields]);

  const addField = (fieldData: Omit<Field, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newField: Field = {
      ...fieldData,
      id: `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    setFields(prev => [...prev, newField]);
    return newField;
  };

  const updateField = (id: string, updates: Partial<Field>) => {
    setFields(prev => 
      prev.map(field => 
        field.id === id 
          ? { ...field, ...updates, updatedAt: new Date().toISOString() } 
          : field
      )
    );
  };

  const deleteField = (id: string) => {
    setFields(prev => prev.filter(field => field.id !== id));
    if (selectedField?.id === id) {
      setSelectedField(null);
    }
  };

  const addSector = (fieldId: string, sectorData: Omit<Sector, 'id' | 'fieldId' | 'createdAt' | 'updatedAt'>) => {
    const newSector: Sector = {
      ...sectorData,
      id: `sector_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      fieldId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setFields(prev => 
      prev.map(field => 
        field.id === fieldId 
          ? { 
              ...field, 
              sectors: [...field.sectors, newSector],
              updatedAt: new Date().toISOString()
            } 
          : field
      )
    );
    
    return newSector;
  };

  const updateSector = (id: string, updates: Partial<Sector>) => {
    setFields(prev => 
      prev.map(field => ({
        ...field,
        sectors: field.sectors.map(sector => 
          sector.id === id 
            ? { ...sector, ...updates, updatedAt: new Date().toISOString() } 
            : sector
        ),
        updatedAt: new Date().toISOString()
      }))
    );
  };

  const deleteSector = (id: string) => {
    setFields(prev => 
      prev.map(field => ({
        ...field,
        sectors: field.sectors.filter(sector => sector.id !== id),
        updatedAt: new Date().toISOString()
      }))
    );
    if (selectedSector?.id === id) {
      setSelectedSector(null);
    }
  };

  const calculateTotalArea = (): number => {
    return fields.reduce((total, field) => total + field.area, 0);
  };

  const getFieldArea = (fieldId: string): number => {
    const field = fields.find(f => f.id === fieldId);
    return field ? field.area : 0;
  };

  // Location search and positioning functions
  const searchLocations = async (query: string): Promise<SearchResult[]> => {
    if (!query.trim()) return [];
    
    try {
      const { searchLocations: searchFn } = await import('@/lib/map-utils');
      return await searchFn(query);
    } catch (error) {
      console.error('Location search failed:', error);
      return [];
    }
  };

  const setPosition = (coordinates: Coordinates) => {
    setMapView(prev => ({
      ...prev,
      center: coordinates
    }));
  };

  const getCurrentLocation = (): Promise<Coordinates> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser. Please use manual positioning.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: Coordinates = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setPosition(coords);
          resolve(coords);
        },
        (error) => {
          let errorMessage = 'Unable to get current location';
          let userFriendlyMessage = 'Location services are disabled. Please use the manual positioning tool.';
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              userFriendlyMessage = 'Location access denied. Please enable location services in your browser settings or use manual positioning.';
              break;
            case error.POSITION_UNAVAILABLE:
              userFriendlyMessage = 'Location information is unavailable. Please check your internet connection or use manual positioning.';
              break;
            case error.TIMEOUT:
              userFriendlyMessage = 'Location request timed out. Please try again or use manual positioning.';
              break;
          }
          reject(new Error(userFriendlyMessage));
        }
      );
    });
  };

  const addRecentSearch = (search: SearchResult) => {
    setRecentSearches(prev => {
      // Remove duplicates
      const filtered = prev.filter(item => item.display_name !== search.display_name);
      // Add to beginning and limit to 5
      return [search, ...filtered].slice(0, 5);
    });
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  return (
    <MapContext.Provider value={{
      mapView,
      setMapView,
      drawing,
      setDrawing,
      selectedField,
      setSelectedField,
      selectedSector,
      setSelectedSector,
      fields,
      setFields,
      addField,
      updateField,
      deleteField,
      addSector,
      updateSector,
      deleteSector,
      calculateTotalArea,
      getFieldArea,
      searchLocations,
      setPosition,
      getCurrentLocation,
      recentSearches,
      addRecentSearch,
      clearRecentSearches
    }}>
      {children}
    </MapContext.Provider>
  );
};

export const useMap = () => {
  const context = useContext(MapContext);
  if (context === undefined) {
    throw new Error('useMap must be used within a MapProvider');
  }
  return context;
};