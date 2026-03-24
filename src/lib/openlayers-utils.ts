import { Field, Sector, Coordinates } from '@/lib/data';
import GeoJSON from 'ol/format/GeoJSON';
import { Feature } from 'ol';
import { Polygon, MultiPolygon, LineString, Geometry } from 'ol/geom';
import { Style, Fill, Stroke, Circle as CircleStyle, Text } from 'ol/style';
import { fromLonLat, toLonLat } from 'ol/proj';
import { getArea, getLength } from 'ol/sphere';
import Draw, { createBox } from 'ol/interaction/Draw';
import Modify from 'ol/interaction/Modify';
import VectorSource from 'ol/source/Vector';

/**
 * Converts field data to OpenLayers-compatible GeoJSON format
 */
export function convertToGeoJSON(fields: Field[]): any {
  const features = fields.map(field => ({
    type: 'Feature',
    properties: {
      id: field.id,
      name: field.name,
      ownerId: field.ownerId,
      area: field.area,
      cropType: field.cropType,
      plantingDate: field.plantingDate,
      status: field.status,
      sectorCount: field.sectors.length,
      createdAt: field.createdAt,
      updatedAt: field.updatedAt,
      sectors: field.sectors.map(sector => ({
        id: sector.id,
        name: sector.name,
        area: sector.area,
        cropType: sector.cropType,
        plantingDate: sector.plantingDate,
        status: sector.status,
        color: sector.color,
        notes: sector.notes
      }))
    },
    geometry: {
      type: 'MultiPolygon',
      coordinates: field.sectors.map(sector => [
        sector.boundary.map(coord => [coord.lng, coord.lat])
      ])
    }
  }));

  return {
    type: 'FeatureCollection',
    features
  };
}

/**
 * Creates OpenLayers features from field data
 */
export function createFeaturesFromFields(fields: Field[]): Feature[] {
  const geojsonObject = convertToGeoJSON(fields);
  const format = new GeoJSON();
  
  const features = format.readFeatures(geojsonObject, {
    featureProjection: 'EPSG:3857',
    dataProjection: 'EPSG:4326'
  });
  
  // Add field data to each feature
  features.forEach((feature, index) => {
    const field = fields[index];
    feature.set('fieldData', field);
  });
  
  return features;
}

/**
 * Creates a style for field features based on sector colors
 */
export function createFieldStyle(feature: Feature, resolution: number): Style | undefined {
  const fieldData = feature.get('fieldData') as Field | undefined;
  if (!fieldData || !fieldData.sectors || fieldData.sectors.length === 0) {
    return undefined;
  }

  // Use the first sector's color as the base
  const baseColor = fieldData.sectors[0]?.color || '#3b82f6';
  
  // Parse hex color and convert to rgba
  const rgba = hexToRgba(baseColor, 0.4);
  
  return new Style({
    fill: new Fill({
      color: rgba
    }),
    stroke: new Stroke({
      color: baseColor,
      width: 2
    })
  });
}

/**
 * Creates hover style for selected field
 */
export function createSelectedStyle(feature: Feature): Style | undefined {
  const fieldData = feature.get('fieldData') as Field | undefined;
  if (!fieldData) {
    return undefined;
  }

  const baseColor = fieldData.sectors[0]?.color || '#3b82f6';
  const rgba = hexToRgba(baseColor, 0.6);
  
  return new Style({
    fill: new Fill({
      color: rgba
    }),
    stroke: new Stroke({
      color: baseColor,
      width: 4
    })
  });
}

/**
 * Creates a style function for the vector layer
 */
export function createStyleFunction(selectedFieldId?: string): (feature: any, resolution: number) => Style | undefined {
  return (feature: any, resolution: number) => {
    const fieldData = feature.get('fieldData') as Field | undefined;
    if (!fieldData) return undefined;
    
    if (selectedFieldId && fieldData.id === selectedFieldId) {
      return createSelectedStyle(feature);
    }
    
    return createFieldStyle(feature, resolution);
  };
}

/**
 * Converts coordinates from [lat, lng] to OpenLayers format [x, y] in EPSG:3857
 */
export function toOpenLayersCoordinates(coords: Coordinates): [number, number] {
  const result = fromLonLat([coords.lng, coords.lat]);
  return [result[0], result[1]];
}

/**
 * Converts OpenLayers coordinates back to [lat, lng]
 */
export function fromOpenLayersCoordinates(coords: [number, number]): Coordinates {
  const [lng, lat] = toLonLat(coords);
  return { lat, lng };
}

/**
 * Creates a marker feature at specified coordinates
 */
export function createMarkerFeature(coordinates: Coordinates): Feature {
  const olCoords = toOpenLayersCoordinates(coordinates);
  const point = new Point(olCoords);
  const feature = new Feature(point);
  
  feature.setStyle(new Style({
    image: new CircleStyle({
      radius: 8,
      fill: new Fill({
        color: '#ef4444'
      }),
      stroke: new Stroke({
        color: '#ffffff',
        width: 2
      })
    })
  }));
  
  return feature;
}

/**
 * Helper function to convert hex color to rgba
 */
function hexToRgba(hex: string, alpha: number = 1): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Exports field data and drawings as GeoJSON file
 */
export function exportToGeoJSON(fields: Field[], filename: string = 'territory-data.geojson', drawings?: any[]): void {
  const fieldsGeoJSON = convertToGeoJSON(fields);
  
  // Combine fields and drawings if provided
  let finalGeoJSON = fieldsGeoJSON;
  
  if (drawings && drawings.length > 0) {
    finalGeoJSON = {
      type: 'FeatureCollection',
      features: [
        ...fieldsGeoJSON.features,
        ...drawings
      ]
    };
  }
  
  const dataStr = JSON.stringify(finalGeoJSON, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', filename);
  linkElement.click();
}

/**
 * Exports only drawings as GeoJSON
 */
export function exportDrawingsOnly(drawings: any[], filename: string = 'drawings.geojson'): void {
  const geoJSON = {
    type: 'FeatureCollection',
    features: drawings
  };
  
  const dataStr = JSON.stringify(geoJSON, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
  
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', filename);
  linkElement.click();
}

/**
 * Validates GeoJSON data structure
 */
export function validateGeoJSON(geojson: any): boolean {
  if (!geojson || typeof geojson !== 'object') return false;
  if (geojson.type !== 'FeatureCollection') return false;
  if (!Array.isArray(geojson.features)) return false;
  
  return geojson.features.every((feature: any) => {
    if (!feature || typeof feature !== 'object') return false;
    if (feature.type !== 'Feature') return false;
    if (!feature.geometry || typeof feature.geometry !== 'object') return false;
    if (!['Point', 'LineString', 'Polygon', 'MultiPolygon'].includes(feature.geometry.type)) return false;
    return true;
  });
}

/**
 * Gets the extent of all features to fit map view
 */
export function getFeaturesExtent(features: Feature[]): [number, number, number, number] | null {
  if (features.length === 0) return null;
  
  let extent = features[0].getGeometry()?.getExtent();
  if (!extent) return null;
  
  for (let i = 1; i < features.length; i++) {
    const geomExtent = features[i].getGeometry()?.getExtent();
    if (geomExtent) {
      extent = [
        Math.min(extent[0], geomExtent[0]),
        Math.min(extent[1], geomExtent[1]),
        Math.max(extent[2], geomExtent[2]),
        Math.max(extent[3], geomExtent[3])
      ];
    }
  }
  
  return extent as [number, number, number, number];
}

/**
 * Creates popup content HTML for a field feature
 */
export function createPopupContent(feature: Feature): string {
  const fieldData = feature.get('fieldData') as Field | undefined;
  if (!fieldData) return '';
  
  const sector = fieldData.sectors[0];
  
  return `
    <div style="font-family: sans-serif; padding: 8px;">
      <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold;">${fieldData.name}</h3>
      <div style="font-size: 13px;">
        <p style="margin: 4px 0;"><strong>Area:</strong> ${fieldData.area.toFixed(2)} ha</p>
        <p style="margin: 4px 0;"><strong>Crop Type:</strong> ${fieldData.cropType || 'Not specified'}</p>
        <p style="margin: 4px 0;"><strong>Status:</strong> ${fieldData.status}</p>
        <p style="margin: 4px 0;"><strong>Sectors:</strong> ${fieldData.sectors.length}</p>
        ${sector?.notes ? `<p style="margin: 8px 0 0 0; padding-top: 8px; border-top: 1px solid #eee;">${sector.notes}</p>` : ''}
      </div>
    </div>
  `;
}

// Import Point from OpenLayers
import Point from 'ol/geom/Point';

/**
 * Creates a draw interaction for the specified geometry type
 */
export function createDrawInteraction(
  type: 'Polygon' | 'LineString' | 'Circle' | 'Point',
  source: VectorSource,
  geometryFunction?: any
): Draw {
  return new Draw({
    source: source,
    type: type,
    geometryFunction: geometryFunction,
    style: new Style({
      fill: new Fill({
        color: 'rgba(59, 130, 246, 0.2)'
      }),
      stroke: new Stroke({
        color: '#3b82f6',
        width: 2,
        lineDash: [10, 5]
      }),
      image: new CircleStyle({
        radius: 6,
        fill: new Fill({
          color: '#3b82f6'
        }),
        stroke: new Stroke({
          color: '#ffffff',
          width: 2
        })
      })
    })
  });
}

/**
 * Creates a modify interaction for editing features
 */
export function createModifyInteraction(source: VectorSource): Modify {
  return new Modify({
    source: source,
    style: new Style({
      stroke: new Stroke({
        color: '#ef4444',
        width: 3
      }),
      image: new CircleStyle({
        radius: 7,
        fill: new Fill({
          color: '#ef4444'
        }),
        stroke: new Stroke({
          color: '#ffffff',
          width: 2
        })
      })
    })
  });
}

/**
 * Formats area measurement in appropriate units
 */
export function formatArea(area: number): string {
  if (area > 10000) {
    // Convert to hectares (1 hectare = 10,000 m²)
    const hectares = area / 10000;
    return `${hectares.toFixed(2)} ha`;
  } else {
    return `${area.toFixed(2)} m²`;
  }
}

/**
 * Formats length measurement in appropriate units
 */
export function formatLength(length: number): string {
  if (length > 1000) {
    // Convert to kilometers
    const km = length / 1000;
    return `${km.toFixed(2)} km`;
  } else {
    return `${length.toFixed(2)} m`;
  }
}

/**
 * Calculates the area of a feature in square meters
 */
export function getFeatureArea(feature: Feature): number {
  const geometry = feature.getGeometry();
  if (!geometry) return 0;
  
  const geomType = geometry.getType();
  if (geomType === 'Polygon') {
    return getArea(geometry as Polygon);
  } else if (geomType === 'MultiPolygon') {
    const polygons = (geometry as MultiPolygon).getPolygons();
    let totalArea = 0;
    polygons.forEach(polygon => {
      totalArea += getArea(polygon);
    });
    return totalArea;
  }
  return 0;
}

/**
 * Calculates the length of a feature in meters
 */
export function getFeatureLength(feature: Feature): number {
  const geometry = feature.getGeometry();
  if (!geometry) return 0;
  
  const geomType = geometry.getType();
  if (geomType === 'LineString') {
    return getLength(geometry as LineString);
  } else if (geomType === 'Polygon') {
    // Calculate perimeter of polygon
    const coordinates = (geometry as Polygon).getCoordinates()[0];
    let length = 0;
    for (let i = 0; i < coordinates.length - 1; i++) {
      const segment = new LineString([coordinates[i], coordinates[i + 1]]);
      length += getLength(segment);
    }
    return length;
  }
  return 0;
}

/**
 * Creates a style for drawn/measurement features
 */
export function createDrawingStyle(): Style {
  return new Style({
    fill: new Fill({
      color: 'rgba(59, 130, 246, 0.3)'
    }),
    stroke: new Stroke({
      color: '#3b82f6',
      width: 2
    }),
    image: new CircleStyle({
      radius: 6,
      fill: new Fill({
        color: '#3b82f6'
      }),
      stroke: new Stroke({
        color: '#ffffff',
        width: 2
      })
    })
  });
}

/**
 * Creates a style for measurement features (different color)
 */
export function createMeasureStyle(): Style {
  return new Style({
    fill: new Fill({
      color: 'rgba(16, 185, 129, 0.3)'
    }),
    stroke: new Stroke({
      color: '#10b981',
      width: 2,
      lineDash: [10, 5]
    }),
    image: new CircleStyle({
      radius: 6,
      fill: new Fill({
        color: '#10b981'
      }),
      stroke: new Stroke({
        color: '#ffffff',
        width: 2
      })
    })
  });
}

/**
 * Creates measurement result content for popup
 */
export function createMeasurementResult(type: 'area' | 'distance', value: number): string {
  const formatted = type === 'area' ? formatArea(value) : formatLength(value);
  const icon = type === 'area' ? '📏' : '↔️';
  
  return `
    <div style="font-family: sans-serif; padding: 8px; min-width: 150px;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
        <span style="font-size: 18px;">${icon}</span>
        <strong style="font-size: 14px;">${type === 'area' ? 'Area' : 'Distance'}</strong>
      </div>
      <div style="font-size: 18px; font-weight: bold; color: #10b981; margin: 8px 0;">
        ${formatted}
      </div>
      <button onclick="navigator.clipboard.writeText('${formatted}'); alert('Copied!')" 
              style="margin-top: 4px; padding: 4px 8px; font-size: 12px; cursor: pointer; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 4px;">
        📋 Copy
      </button>
    </div>
  `;
}
