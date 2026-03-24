import { Coordinates } from '@/lib/data';

// Default map configuration
export const DEFAULT_CENTER: Coordinates = { lat: 0, lng: 0 };
export const DEFAULT_ZOOM = 2;
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 18;

// Map tile providers
export const TILE_PROVIDERS = {
  openStreetMap: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
  }
};

// Color palette for sectors
export const SECTOR_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
  '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
];

// Get a color for a sector (cycles through the palette)
export const getSectorColor = (index: number): string => {
  return SECTOR_COLORS[index % SECTOR_COLORS.length];
};

// Calculate centroid of a polygon
export const calculateCentroid = (coordinates: Coordinates[]): Coordinates => {
  if (coordinates.length === 0) {
    return { lat: 0, lng: 0 };
  }
  
  let latSum = 0;
  let lngSum = 0;
  
  for (const coord of coordinates) {
    latSum += coord.lat;
    lngSum += coord.lng;
  }
  
  return {
    lat: latSum / coordinates.length,
    lng: lngSum / coordinates.length
  };
};

// Calculate distance between two points (in kilometers)
export const calculateDistance = (point1: Coordinates, point2: Coordinates): number => {
  const R = 6371; // Earth's radius in km
  const dLat = deg2rad(point2.lat - point1.lat);
  const dLng = deg2rad(point2.lng - point1.lng);
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(point1.lat)) * Math.cos(deg2rad(point2.lat)) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Convert degrees to radians
const deg2rad = (deg: number): number => {
  return deg * (Math.PI/180);
};

// Validate if coordinates form a valid polygon
export const isValidPolygon = (coordinates: Coordinates[]): boolean => {
  // Need at least 3 points for a polygon
  if (coordinates.length < 3) return false;
  
  // Check if all coordinates are valid
  for (const coord of coordinates) {
    if (!isValidCoordinate(coord)) return false;
  }
  
  // Check if polygon is closed (first and last points should be the same)
  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];
  
  return Math.abs(first.lat - last.lat) < 0.0001 && Math.abs(first.lng - last.lng) < 0.0001;
};

// Validate single coordinate
export const isValidCoordinate = (coord: Coordinates): boolean => {
  return (
    coord.lat >= -90 && 
    coord.lat <= 90 && 
    coord.lng >= -180 && 
    coord.lng <= 180
  );
};

// Format area for display
export const formatArea = (area: number): string => {
  if (area < 0.01) {
    // Convert to square meters for very small areas
    return `${(area * 10000).toFixed(2)} m²`;
  } else if (area < 1) {
    // Convert to ares for small areas
    return `${(area * 100).toFixed(2)} a`;
  } else {
    return `${area.toFixed(2)} ha`;
  }
};

// Format coordinates for display
export const formatCoordinates = (coord: Coordinates): string => {
  return `${coord.lat.toFixed(6)}, ${coord.lng.toFixed(6)}`;
};

// Generate bounds from coordinates
export const getBounds = (coordinates: Coordinates[]): [[number, number], [number, number]] | null => {
  if (coordinates.length === 0) return null;
  
  let minLat = coordinates[0].lat;
  let maxLat = coordinates[0].lat;
  let minLng = coordinates[0].lng;
  let maxLng = coordinates[0].lng;
  
  for (const coord of coordinates) {
    minLat = Math.min(minLat, coord.lat);
    maxLat = Math.max(maxLat, coord.lat);
    minLng = Math.min(minLng, coord.lng);
    maxLng = Math.max(maxLng, coord.lng);
  }
  
  return [[minLat, minLng], [maxLat, maxLng]];
};

// Check if a point is inside a polygon using ray casting algorithm
export const isPointInPolygon = (point: Coordinates, polygon: Coordinates[]): boolean => {
  let inside = false;
  const x = point.lng;
  const y = point.lat;
  
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;
    
    const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  
  return inside;
};

// Simplify polygon coordinates (Douglas-Peucker algorithm)
export const simplifyPolygon = (coordinates: Coordinates[], tolerance: number = 0.0001): Coordinates[] => {
  if (coordinates.length <= 2) return coordinates;
  
  const getSqDist = (p1: Coordinates, p2: Coordinates): number => {
    const dx = p1.lng - p2.lng;
    const dy = p1.lat - p2.lat;
    return dx * dx + dy * dy;
  };
  
  const getSqSegDist = (p: Coordinates, p1: Coordinates, p2: Coordinates): number => {
    let x = p1.lng;
    let y = p1.lat;
    let dx = p2.lng - x;
    let dy = p2.lat - y;
    
    if (dx !== 0 || dy !== 0) {
      const t = ((p.lng - x) * dx + (p.lat - y) * dy) / (dx * dx + dy * dy);
      if (t > 1) {
        x = p2.lng;
        y = p2.lat;
      } else if (t > 0) {
        x += dx * t;
        y += dy * t;
      }
    }
    
    dx = p.lng - x;
    dy = p.lat - y;
    
    return dx * dx + dy * dy;
  };
  
  const simplifyDPStep = (points: Coordinates[], first: number, last: number, sqTolerance: number, simplified: Coordinates[]) => {
    let maxSqDist = sqTolerance;
    let index = -1;
    
    for (let i = first + 1; i < last; i++) {
      const sqDist = getSqSegDist(points[i], points[first], points[last]);
      if (sqDist > maxSqDist) {
        index = i;
        maxSqDist = sqDist;
      }
    }
    
    if (index !== -1) {
      if (index - first > 1) simplifyDPStep(points, first, index, sqTolerance, simplified);
      simplified.push(points[index]);
      if (last - index > 1) simplifyDPStep(points, index, last, sqTolerance, simplified);
    }
  };
  
  const last = coordinates.length - 1;
  const simplified: Coordinates[] = [coordinates[0]];
  
  simplifyDPStep(coordinates, 0, last, tolerance * tolerance, simplified);
  simplified.push(coordinates[last]);
  
  return simplified;
};

// Generate random coordinates within bounds for demo purposes
export const generateRandomCoordinates = (center: Coordinates, radiusKm: number = 10): Coordinates => {
  const y0 = center.lat;
  const x0 = center.lng;
  
  // Convert radius from km to degrees (approximate)
  const radiusInDegrees = radiusKm / 111.32;
  
  // Random angle
  const angle = Math.random() * 2 * Math.PI;
  
  // Random distance
  const distance = Math.random() * radiusInDegrees;
  
  // Calculate new point
  const lat = y0 + distance * Math.cos(angle);
  const lng = x0 + distance * Math.sin(angle) / Math.cos(y0 * Math.PI / 180);
  
  return { lat, lng };
};