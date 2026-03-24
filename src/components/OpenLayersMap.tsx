"use client";

import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import XYZ from 'ol/source/XYZ';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import Overlay from 'ol/Overlay';
import { fromLonLat } from 'ol/proj';
import GeoJSON from 'ol/format/GeoJSON';
import { defaults as defaultInteractions, Select, Draw, Modify } from 'ol/interaction';
import { createBox } from 'ol/interaction/Draw';
import { Style, Fill, Stroke, Circle as CircleStyle } from 'ol/style';
import { createFeaturesFromFields, createStyleFunction, toOpenLayersCoordinates, createPopupContent, getFeaturesExtent, createDrawInteraction, createModifyInteraction, formatArea, formatLength, getFeatureArea, getFeatureLength, createDrawingStyle, createMeasureStyle, createMeasurementResult } from '@/lib/openlayers-utils';
import { Field, Coordinates } from '@/lib/data';
import { Feature } from 'ol';
import { useMap } from '@/contexts/MapContext';
import { Button } from '@/components/ui/button';
import { MapPin, Layers, Locate, Globe } from 'lucide-react';
import 'ol/ol.css';

interface OpenLayersMapProps {
  mapView: any;
  fields: Field[];
  selectedField: Field | null;
  onFieldSelect: (fieldId: string) => void;
  onMapReady: () => void;
  drawings?: any[];
  onDrawingsChange?: (drawings: any[]) => void;
  onActiveToolChange?: (tool: string | null) => void;
  onUndoRedoChange?: (canUndo: boolean, canRedo: boolean) => void;
  onNewDrawing?: (drawing: any) => void;
}

interface PositionControlState {
  currentPosition: Coordinates;
}

export interface OpenLayersMapApi {
  enableDrawPolygon: () => void;
  enableDrawLine: () => void;
  enableDrawBox: () => void;
  enableFreehandPolygon: () => void;
  enableFreehandLine: () => void;
  enableModify: () => void;
  clearDrawings: () => void;
  enableMeasureArea: () => void;
  enableMeasureDistance: () => void;
  clearMeasurements: () => void;
  deactivateTools: () => void;
  activeTool: string | null;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  switchLayer: (layer: 'normal' | 'terrain' | 'satellite') => void;
  getDrawingCount: () => number;
  getDrawings: () => any[];
  finishDrawing: () => void;
  cancelDrawing: () => void;
  isDrawingActive: () => boolean;
}

interface OpenLayersMapComponentProps extends OpenLayersMapProps {
  showDetailsSheet?: boolean;
  setShowDetailsSheet?: (open: boolean) => void;
  showAnalyticsSheet?: boolean;
  setShowAnalyticsSheet?: (open: boolean) => void;
}


export const OpenLayersMap = forwardRef<OpenLayersMapApi, OpenLayersMapComponentProps>(function OpenLayersMap({
  mapView,
  fields,
  selectedField,
  onFieldSelect,
  onMapReady,
  drawings,
  onDrawingsChange,
  onActiveToolChange,
  onUndoRedoChange,
  onNewDrawing,
  showDetailsSheet = false,
  setShowDetailsSheet,
  showAnalyticsSheet = false,
  setShowAnalyticsSheet
}, ref) {
  const mapRef = useRef<HTMLDivElement>(null);
  const olMapRef = useRef<Map | null>(null);
  const vectorSourceRef = useRef<VectorSource | null>(null);
  const overlayRef = useRef<Overlay | null>(null);
  const selectInteractionRef = useRef<Select | null>(null);
  const drawInteractionRef = useRef<Draw | null>(null);
  const modifyInteractionRef = useRef<Modify | null>(null);
  const drawingSourceRef = useRef<VectorSource | null>(null);

  // Undo/Redo history stacks
  const undoStackRef = useRef<Feature[]>([]);
  const redoStackRef = useRef<Feature[]>([]);

  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentLayer, setCurrentLayer] = useState<'normal' | 'terrain' | 'satellite'>('normal');
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const activeToolRef = useRef<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentDrawingFeature, setCurrentDrawingFeature] = useState<Feature | null>(null);

  const updateActiveTool = (tool: string | null) => {
    activeToolRef.current = tool;
    setActiveTool(tool);
    onActiveToolChange?.(tool);
  };

  const notifyUndoRedo = () => {
    onUndoRedoChange?.(
      undoStackRef.current.length > 0,
      redoStackRef.current.length > 0
    );
  };
  const [positionControl, setPositionControl] = useState<PositionControlState>({
    currentPosition: mapView.center
  });

  const {
    setMapView,
    setPosition,
    addRecentSearch
  } = useMap();

  // Keyboard shortcuts handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input/textarea
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // ESC - Deactivate current tool
      if (e.key === 'Escape') {
        deactivateTools();
        return;
      }

      // Ctrl+Z - Undo
      if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }

      // Ctrl+Y or Ctrl+Shift+Z - Redo
      if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z') || (e.ctrlKey && e.shiftKey && e.key === 'Z')) {
        e.preventDefault();
        redo();
        return;
      }

      // Single key shortcuts (only when no modifier keys)
      if (!e.ctrlKey && !e.altKey && !e.metaKey) {
        switch (e.key.toLowerCase()) {
          case 'd': // Draw Polygon
            enableDrawPolygon();
            break;
          case 'l': // Draw Line
            enableDrawLine();
            break;
          case 'b': // Draw Box
            enableDrawBox();
            break;
          case 'm': // Modify
            enableModify();
            break;
          case 'a': // Measure Area
            enableMeasureArea();
            break;
          case 's': // Measure Distance
            enableMeasureDistance();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Initialize client-side rendering
  useEffect(() => {
    setIsClient(true);
    // Detect touch device
    const hasTouchScreen =
      typeof window !== 'undefined' &&
      (navigator.maxTouchPoints > 0 ||
        window.matchMedia('(pointer: coarse)').matches);
    setIsTouchDevice(hasTouchScreen);
  }, []);

  // Helper to notify parent of drawing changes
  const triggerDrawingsChange = () => {
    if (onDrawingsChange && drawingSourceRef.current) {
      // Small timeout to ensure the feature is added to the source after drawend
      setTimeout(() => {
        if (!drawingSourceRef.current) return;
        const features = drawingSourceRef.current.getFeatures();

        // Ensure each feature has an ID in its properties and as an OL identifier
        features.forEach((feature, i) => {
          if (!feature.getId()) {
            feature.setId(`drawing-${Date.now()}-${i}`);
          }
        });

        const format = new GeoJSON();
        const geojson = format.writeFeaturesObject(features, {
          featureProjection: 'EPSG:3857',
          dataProjection: 'EPSG:4326'
        });

        onDrawingsChange(geojson.features);
      }, 100);
    }
  };

  // Sync drawings from props if they change externally
  useEffect(() => {
    if (!drawingSourceRef.current || !isClient || !drawings) return;

    const currentDrawings = getDrawings();
    if (JSON.stringify(currentDrawings) === JSON.stringify(drawings)) return;

    drawingSourceRef.current.clear();
    const format = new GeoJSON();
    const features = format.readFeatures({
      type: 'FeatureCollection',
      features: drawings
    }, {
      featureProjection: 'EPSG:3857',
      dataProjection: 'EPSG:4326'
    });
    drawingSourceRef.current.addFeatures(features);

    // Reset undo/redo stacks when synced externally
    undoStackRef.current = [...features];
    redoStackRef.current = [];
  }, [drawings, isClient]);

  // Initialize OpenLayers Map
  useEffect(() => {
    if (!mapRef.current || !isClient) return;

    // Wait for the container to have dimensions before initializing
    const initializeMap = () => {
      if (!mapRef.current) return;

      const containerRect = mapRef.current.getBoundingClientRect();
      if (containerRect.width === 0 || containerRect.height === 0) {
        // Container not ready, retry in 100ms
        setTimeout(initializeMap, 100);
        return;
      }

      // Create vector source for field data
      const vectorSource = new VectorSource({
        features: []
      });
      vectorSourceRef.current = vectorSource;

      // Create vector layer with style function
      const vectorLayer = new VectorLayer({
        source: vectorSource,
        style: createStyleFunction(),
        zIndex: 10
      });

      // Create drawing source for temporary drawings and measurements
      const drawingSource = new VectorSource();
      drawingSourceRef.current = drawingSource;

      // Create drawing layer
      const drawingLayer = new VectorLayer({
        source: drawingSource,
        style: createDrawingStyle(),
        zIndex: 20
      });

      // Create tile layers
      // Normal layer (OSM)
      const normalLayer = new TileLayer({
        source: new OSM({
          attributions: '© OpenStreetMap contributors'
        }),
        preload: Infinity,
        visible: true
      });

      // Terrain layer (OpenTopoMap)
      const terrainLayer = new TileLayer({
        source: new XYZ({
          url: 'https://{a-c}.tile.opentopomap.org/{z}/{x}/{y}.png',
          maxZoom: 17,
          attributions: 'Map data: © OpenStreetMap contributors, SRTM | Map style: © OpenTopoMap (CC-BY-SA)'
        }),
        preload: Infinity,
        visible: false
      });

      // Satellite layer (ESRI World Imagery)
      const satelliteLayer = new TileLayer({
        source: new XYZ({
          url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          maxZoom: 19,
          attributions: 'Tiles © Esri — Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
        }),
        preload: Infinity,
        visible: false
      });

      // Store layer references for later access
      const layers = {
        normal: normalLayer,
        terrain: terrainLayer,
        satellite: satelliteLayer
      };

      // Create popup overlay
      const overlayContainer = document.createElement('div');
      overlayContainer.className = 'ol-popup';
      overlayContainer.style.backgroundColor = 'white';
      overlayContainer.style.borderRadius = '8px';
      overlayContainer.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
      overlayContainer.style.padding = '0';
      overlayContainer.style.minWidth = '250px';

      const overlay = new Overlay({
        element: overlayContainer,
        positioning: 'bottom-center',
        stopEvent: true,
        offset: [0, -10]
      });
      overlayRef.current = overlay;

      // Create select interaction
      const selectInteraction = new Select({
        condition: (event) => {
          // Single click to select
          return event.type === 'click';
        },
        filter: (feature) => {
          return !!feature.get('fieldData');
        }
      });

      selectInteraction.on('select', (e) => {
        const selected = e.target.getFeatures().getArray()[0];
        if (selected) {
          const fieldData = selected.get('fieldData');
          if (fieldData) {
            onFieldSelect(fieldData.id);

            // Show popup
            const popupContent = createPopupContent(selected);
            if (popupContent && overlayContainer) {
              overlayContainer.innerHTML = `
                <div style="position: relative;">
                  <button onclick="this.parentElement.parentElement.style.display='none'" 
                          style="position: absolute; top: 4px; right: 4px; background: none; border: none; cursor: pointer; font-size: 16px; color: #666;">
                    ×
                  </button>
                  ${popupContent}
                </div>
              `;
              const geom = selected.getGeometry();
              if (geom) {
                const extent = geom.getExtent();
                const center = [(extent[0] + extent[2]) / 2, (extent[1] + extent[3]) / 2];
                overlay.setPosition(center);
              }
            }
          }
        } else {
          onFieldSelect('');
          if (overlay) {
            overlay.setPosition(undefined);
          }
        }
      });

      selectInteractionRef.current = selectInteraction;

      // Initialize map with all layers (only normal visible by default)
      const map = new Map({
        target: mapRef.current,
        layers: [normalLayer, terrainLayer, satelliteLayer, vectorLayer, drawingLayer],
        overlays: [overlay],
        pixelRatio: window.devicePixelRatio || 2,
        view: new View({
          center: fromLonLat([mapView.center.lng, mapView.center.lat]),
          zoom: mapView.zoom,
          minZoom: 10, // Minimum zoom for territory context
          maxZoom: 18 // Maximum zoom for detailed field work
        }),
        interactions: defaultInteractions().extend([selectInteraction])
      });

      olMapRef.current = map;

      // Store layers reference on the map instance for easy access
      (map as any).baseLayers = layers;

      // Mark map as ready after a short delay to ensure rendering
      setTimeout(() => {
        map.updateSize();
        requestAnimationFrame(() => map.updateSize());
        setIsLoading(false);
        onMapReady();
      }, 200);

      // Cleanup - this won't be called since we're in a nested function
      // We need to track the map instance differently
    };

    // Start initialization
    initializeMap();

    // Setup ResizeObserver to handle container size changes
    let resizeObserver: ResizeObserver | null = null;
    if (mapRef.current) {
      resizeObserver = new ResizeObserver(() => {
        if (olMapRef.current) {
          olMapRef.current.updateSize();
        }
      });
      resizeObserver.observe(mapRef.current);
    }

    // Cleanup
    return () => {
      if (resizeObserver && mapRef.current) {
        resizeObserver.unobserve(mapRef.current);
      }
      if (olMapRef.current) {
        olMapRef.current.setTarget(undefined);
      }
    };
  }, [isClient]);

  // Update vector layer features when fields change
  useEffect(() => {
    if (!vectorSourceRef.current || !olMapRef.current) return;

    const vectorSource = vectorSourceRef.current;
    vectorSource.clear();

    if (fields.length > 0) {
      const features = createFeaturesFromFields(fields);
      vectorSource.addFeatures(features);

      // Update style function with current selection
      const vectorLayer = olMapRef.current!.getLayers().getArray()[1] as VectorLayer;
      if (vectorLayer) {
        vectorLayer.setStyle(createStyleFunction(selectedField?.id));
      }
    }
  }, [fields, selectedField]);

  // Update map view when mapView prop changes
  useEffect(() => {
    if (!olMapRef.current) return;

    const map = olMapRef.current;
    const view = map.getView();
    const currentCenter = view.getCenter();

    if (currentCenter) {
      const [currentLng, currentLat] = view.getProjection().getUnits() === 'degrees'
        ? currentCenter
        : require('ol/proj').toLonLat(currentCenter);

      // Only update if significantly different
      if (Math.abs(currentLat - mapView.center.lat) > 0.0001 ||
        Math.abs(currentLng - mapView.center.lng) > 0.0001 ||
        view.getZoom() !== mapView.zoom) {
        view.animate({
          center: fromLonLat([mapView.center.lng, mapView.center.lat]),
          zoom: mapView.zoom,
          duration: 500
        });
      }
    }
  }, [mapView]);

  // Handle layer switch
  const handleLayerSwitch = (layerType: 'normal' | 'terrain' | 'satellite') => {
    if (!olMapRef.current) return;

    const map = olMapRef.current;
    const layers = (map as any).baseLayers;

    if (!layers) return;

    // Hide all layers
    layers.normal.setVisible(false);
    layers.terrain.setVisible(false);
    layers.satellite.setVisible(false);

    // Show selected layer
    layers[layerType].setVisible(true);
    setCurrentLayer(layerType);

    // Save preference to localStorage
    localStorage.setItem('agroMarketMapLayer', layerType);
  };

  // Load saved layer preference
  useEffect(() => {
    const savedLayer = localStorage.getItem('agroMarketMapLayer') as 'normal' | 'terrain' | 'satellite' | null;
    if (savedLayer && isClient) {
      setCurrentLayer(savedLayer);
      // Wait for map to be ready before switching
      setTimeout(() => {
        if (olMapRef.current) {
          handleLayerSwitch(savedLayer);
        }
      }, 500);
    }
  }, [isClient]);

  // Remove all interactions
  const removeInteractions = () => {
    if (!olMapRef.current) return;

    const map = olMapRef.current;
    const interactions = map.getInteractions();

    // Remove draw interaction if exists
    if (drawInteractionRef.current) {
      interactions.remove(drawInteractionRef.current);
      drawInteractionRef.current = null;
    }

    // Remove modify interaction if exists
    if (modifyInteractionRef.current) {
      interactions.remove(modifyInteractionRef.current);
      modifyInteractionRef.current = null;
    }
  };

  // Activate draw polygon tool
  const enableDrawPolygon = () => {
    if (!olMapRef.current || !drawingSourceRef.current) {
      console.error('Map or drawing source not ready');
      return;
    }

    console.log('Enabling draw polygon');
    removeInteractions();
    updateActiveTool('draw-polygon');
    setIsDrawing(true);

    const draw = new Draw({
      source: drawingSourceRef.current,
      type: 'Polygon',
      style: createDrawingStyle(),
      clickTolerance: 12,
      snapTolerance: 20,
    });
    drawInteractionRef.current = draw;
    olMapRef.current.addInteraction(draw);
    console.log('Draw polygon interaction added');

    // Track current drawing feature
    draw.on('drawstart', (event) => {
      setIsDrawing(true);
      setCurrentDrawingFeature(event.feature);
    });

    // Save drawing on completion - tool stays active for continuous drawing
    draw.on('drawend', (event) => {
      const feature = event.feature;
      const area = getFeatureArea(feature);
      const length = getFeatureLength(feature);

      // Store metadata as properties for territory wiring
      feature.set('areaM2', area);
      feature.set('areaHa', area / 10000);
      feature.set('perimeterM', length);
      feature.set('drawnAt', new Date().toISOString());
      feature.set('shapeType', 'polygon');

      // Add to undo stack
      undoStackRef.current.push(feature);
      redoStackRef.current = [];
      notifyUndoRedo();

      // Reset sketch state but keep tool active
      setIsDrawing(false);
      setCurrentDrawingFeature(null);
      triggerDrawingsChange();

      // Notify parent about the completed polygon (for territory saving)
      if (onNewDrawing) {
        setTimeout(() => {
          const format = new GeoJSON();
          const geojsonFeature = format.writeFeatureObject(feature, {
            featureProjection: 'EPSG:3857',
            dataProjection: 'EPSG:4326'
          });
          onNewDrawing(geojsonFeature);
        }, 150);
      }
    });
  };

  // Activate freehand polygon tool (touch-friendly)
  const enableFreehandPolygon = () => {
    if (!olMapRef.current || !drawingSourceRef.current) return;

    removeInteractions();
    updateActiveTool('draw-polygon-freehand');
    setIsDrawing(true);

    const draw = new Draw({
      source: drawingSourceRef.current,
      type: 'Polygon',
      freehand: true,
      style: createDrawingStyle(),
      clickTolerance: 12,
    });
    drawInteractionRef.current = draw;
    olMapRef.current.addInteraction(draw);

    draw.on('drawstart', (event) => {
      setIsDrawing(true);
      setCurrentDrawingFeature(event.feature);
    });

    draw.on('drawend', (event) => {
      const feature = event.feature;
      const area = getFeatureArea(feature);
      feature.set('areaM2', area);
      feature.set('areaHa', area / 10000);
      feature.set('drawnAt', new Date().toISOString());
      feature.set('shapeType', 'polygon-freehand');

      undoStackRef.current.push(feature);
      redoStackRef.current = [];
      notifyUndoRedo();
      setIsDrawing(false);
      setCurrentDrawingFeature(null);
      triggerDrawingsChange();

      if (onNewDrawing) {
        setTimeout(() => {
          const format = new GeoJSON();
          const geojsonFeature = format.writeFeatureObject(feature, {
            featureProjection: 'EPSG:3857',
            dataProjection: 'EPSG:4326'
          });
          onNewDrawing(geojsonFeature);
        }, 150);
      }
    });
  };

  // Activate draw line tool
  const enableDrawLine = () => {
    if (!olMapRef.current || !drawingSourceRef.current) return;

    removeInteractions();
    updateActiveTool('draw-line');
    setIsDrawing(true);

    const draw = new Draw({
      source: drawingSourceRef.current,
      type: 'LineString',
      style: createDrawingStyle(),
      clickTolerance: 12,
      snapTolerance: 20,
    });
    drawInteractionRef.current = draw;
    olMapRef.current.addInteraction(draw);

    draw.on('drawstart', (event) => {
      setIsDrawing(true);
      setCurrentDrawingFeature(event.feature);
    });

    draw.on('drawend', (event) => {
      const feature = event.feature;
      const length = getFeatureLength(feature);
      feature.set('lengthM', length);
      feature.set('drawnAt', new Date().toISOString());
      feature.set('shapeType', 'line');

      undoStackRef.current.push(feature);
      redoStackRef.current = [];
      notifyUndoRedo();
      setIsDrawing(false);
      setCurrentDrawingFeature(null);
      triggerDrawingsChange();
    });
  };

  // Activate freehand line tool (touch-friendly)
  const enableFreehandLine = () => {
    if (!olMapRef.current || !drawingSourceRef.current) return;

    removeInteractions();
    updateActiveTool('draw-line-freehand');
    setIsDrawing(true);

    const draw = new Draw({
      source: drawingSourceRef.current,
      type: 'LineString',
      freehand: true,
      style: createDrawingStyle(),
      clickTolerance: 12,
    });
    drawInteractionRef.current = draw;
    olMapRef.current.addInteraction(draw);

    draw.on('drawstart', (event) => {
      setIsDrawing(true);
      setCurrentDrawingFeature(event.feature);
    });

    draw.on('drawend', (event) => {
      const feature = event.feature;
      const length = getFeatureLength(feature);
      feature.set('lengthM', length);
      feature.set('drawnAt', new Date().toISOString());
      feature.set('shapeType', 'line-freehand');

      undoStackRef.current.push(feature);
      redoStackRef.current = [];
      notifyUndoRedo();
      setIsDrawing(false);
      setCurrentDrawingFeature(null);
      triggerDrawingsChange();
    });
  };

  // Activate draw box tool
  const enableDrawBox = () => {
    if (!olMapRef.current || !drawingSourceRef.current) return;

    removeInteractions();
    updateActiveTool('draw-box');
    setIsDrawing(true);

    const draw = new Draw({
      source: drawingSourceRef.current,
      type: 'Circle',
      geometryFunction: createBox(),
      style: createDrawingStyle(),
      clickTolerance: 12,
      // Box: touch-start sets first corner, touch-end sets opposite corner
    });
    drawInteractionRef.current = draw;
    olMapRef.current.addInteraction(draw);

    draw.on('drawstart', (event) => {
      setIsDrawing(true);
      setCurrentDrawingFeature(event.feature);
    });

    draw.on('drawend', (event) => {
      const feature = event.feature;
      const area = getFeatureArea(feature);
      feature.set('areaM2', area);
      feature.set('areaHa', area / 10000);
      feature.set('drawnAt', new Date().toISOString());
      feature.set('shapeType', 'box');

      undoStackRef.current.push(feature);
      redoStackRef.current = [];
      notifyUndoRedo();
      setIsDrawing(false);
      setCurrentDrawingFeature(null);
      triggerDrawingsChange();

      if (onNewDrawing) {
        setTimeout(() => {
          const format = new GeoJSON();
          const geojsonFeature = format.writeFeatureObject(feature, {
            featureProjection: 'EPSG:3857',
            dataProjection: 'EPSG:4326'
          });
          onNewDrawing(geojsonFeature);
        }, 150);
      }
    });
  };

  // Activate modify tool
  const enableModify = () => {
    if (!olMapRef.current || !drawingSourceRef.current) return;

    removeInteractions();
    updateActiveTool('modify');

    const modify = new Modify({
      source: drawingSourceRef.current,
      // Larger pixel tolerance for touch-friendly vertex grabbing
      pixelTolerance: 20,
      style: new Style({
        stroke: new Stroke({
          color: '#ef4444',
          width: 3
        }),
        image: new CircleStyle({
          // Bigger radius for finger-sized hit targets (~44px touch target at 2x)
          radius: 14,
          fill: new Fill({
            color: '#ef4444'
          }),
          stroke: new Stroke({
            color: '#ffffff',
            width: 3
          })
        })
      })
    });
    modifyInteractionRef.current = modify;
    olMapRef.current.addInteraction(modify);
  };

  // Delete all drawings
  const clearDrawings = () => {
    if (!drawingSourceRef.current) return;
    drawingSourceRef.current.clear();
    undoStackRef.current = [];
    redoStackRef.current = [];
    triggerDrawingsChange();
    notifyUndoRedo();
  };

  // Activate measure area tool
  const enableMeasureArea = () => {
    if (!olMapRef.current || !drawingSourceRef.current) return;

    removeInteractions();
    clearDrawings(); // Clear previous measurements
    updateActiveTool('measure-area');

    const draw = new Draw({
      source: drawingSourceRef.current,
      type: 'Polygon',
      style: createMeasureStyle(),
      clickTolerance: 12,
      snapTolerance: 20,
    });
    drawInteractionRef.current = draw;
    olMapRef.current.addInteraction(draw);

    draw.on('drawend', (event) => {
      const feature = event.feature;
      const area = getFeatureArea(feature);
      const formattedArea = formatArea(area);
      console.log('Measured area:', formattedArea);

      // Add to undo stack
      undoStackRef.current.push(feature);
      redoStackRef.current = [];

      // Show measurement result popup
      const geom = feature.getGeometry();
      if (geom) {
        const extent = geom.getExtent();
        const center = [(extent[0] + extent[2]) / 2, (extent[1] + extent[3]) / 2];

        if (overlayRef.current) {
          const overlay = overlayRef.current;
          const overlayContainer = overlay.getElement();
          if (overlayContainer) {
            overlayContainer.innerHTML = createMeasurementResult('area', area);
            overlay.setPosition(center);
            (overlay as any).setVisible(true);

            // Auto-hide after 10 seconds
            setTimeout(() => {
              if (overlay) {
                (overlay as any).setVisible(false);
              }
            }, 10000);
          }
        }
      }

      // Keep the measurement on the map
      removeInteractions();
      updateActiveTool(null);
    });
  };

  // Activate measure distance tool
  const enableMeasureDistance = () => {
    if (!olMapRef.current || !drawingSourceRef.current) return;

    removeInteractions();
    clearDrawings(); // Clear previous measurements
    updateActiveTool('measure-distance');

    const draw = new Draw({
      source: drawingSourceRef.current,
      type: 'LineString',
      style: createMeasureStyle(),
      clickTolerance: 12,
      snapTolerance: 20,
    });
    drawInteractionRef.current = draw;
    olMapRef.current.addInteraction(draw);

    draw.on('drawend', (event) => {
      const feature = event.feature;
      const length = getFeatureLength(feature);
      const formattedLength = formatLength(length);
      console.log('Measured distance:', formattedLength);

      // Add to undo stack
      undoStackRef.current.push(feature);
      redoStackRef.current = [];

      // Show measurement result popup
      const geom = feature.getGeometry();
      if (geom) {
        const extent = geom.getExtent();
        const center = [(extent[0] + extent[2]) / 2, (extent[1] + extent[3]) / 2];

        if (overlayRef.current) {
          const overlay = overlayRef.current;
          const overlayContainer = overlay.getElement();
          if (overlayContainer) {
            overlayContainer.innerHTML = createMeasurementResult('distance', length);
            overlay.setPosition(center);
            (overlay as any).setVisible(true);

            // Auto-hide after 10 seconds
            setTimeout(() => {
              if (overlay) {
                (overlay as any).setVisible(false);
              }
            }, 10000);
          }
        }
      }

      // Keep the measurement on the map
      removeInteractions();
      updateActiveTool(null);
    });
  };

  // Clear measurements
  const clearMeasurements = () => {
    clearDrawings();
    updateActiveTool(null);
  };

  // Deactivate all tools
  const deactivateTools = () => {
    removeInteractions();
    updateActiveTool(null);
    setIsDrawing(false);
    setCurrentDrawingFeature(null);
  };

  // Finish current drawing (for touch devices)
  const finishDrawing = () => {
    if (!drawInteractionRef.current || !currentDrawingFeature) return;

    // Get the last coordinate from the sketch to finish the drawing
    const sketchCoord = drawInteractionRef.current?.getSketchCoords();
    if (sketchCoord) {
      // Finish the drawing by triggering drawend manually
      drawInteractionRef.current.finishDrawing();
    }
  };

  // Cancel current drawing
  const cancelDrawing = () => {
    if (!olMapRef.current || !drawingSourceRef.current) return;

    // Remove the current drawing feature from the source
    if (currentDrawingFeature) {
      drawingSourceRef.current.removeFeature(currentDrawingFeature);
      setCurrentDrawingFeature(null);
    }

    removeInteractions();
    updateActiveTool(null);
    setIsDrawing(false);
  };

  // Check if a drawing tool is currently active
  const isDrawingActive = () => {
    return isDrawing && (
      activeTool === 'draw-polygon' ||
      activeTool === 'draw-polygon-freehand' ||
      activeTool === 'draw-line' ||
      activeTool === 'draw-line-freehand' ||
      activeTool === 'draw-box' ||
      activeTool === 'measure-area' ||
      activeTool === 'measure-distance'
    );
  };

  // Undo functionality
  const undo = () => {
    if (!drawingSourceRef.current || undoStackRef.current.length === 0) return;

    const lastFeature = undoStackRef.current.pop();
    if (lastFeature) {
      drawingSourceRef.current.removeFeature(lastFeature);
      redoStackRef.current.push(lastFeature);
      triggerDrawingsChange();
      notifyUndoRedo();
    }
  };

  // Redo functionality
  const redo = () => {
    if (!drawingSourceRef.current || redoStackRef.current.length === 0) return;

    const feature = redoStackRef.current.pop();
    if (feature) {
      drawingSourceRef.current.addFeature(feature);
      undoStackRef.current.push(feature);
      triggerDrawingsChange();
      notifyUndoRedo();
    }
  };

  // Check if undo is available
  const canUndo = () => {
    return undoStackRef.current.length > 0;
  };

  // Check if redo is available
  const canRedo = () => {
    return redoStackRef.current.length > 0;
  };

  // Get drawing count
  const getDrawingCount = () => {
    if (!drawingSourceRef.current) return 0;
    return drawingSourceRef.current.getFeatures().length;
  };

  // Get drawings as GeoJSON
  const getDrawings = () => {
    if (!drawingSourceRef.current) return [];

    const features = drawingSourceRef.current.getFeatures();
    const format = new GeoJSON();
    const geojsonObject = format.writeFeaturesObject(features, {
      featureProjection: 'EPSG:3857',
      dataProjection: 'EPSG:4326'
    });
    return geojsonObject.features;
  };

  // Switch map layer
  const switchLayer = (layerType: 'normal' | 'terrain' | 'satellite') => {
    if (!olMapRef.current) return;

    const map = olMapRef.current;
    const layers = (map as any).baseLayers;

    if (!layers) return;

    // Hide all layers
    layers.normal.setVisible(false);
    layers.terrain.setVisible(false);
    layers.satellite.setVisible(false);

    // Show selected layer
    layers[layerType].setVisible(true);
    setCurrentLayer(layerType);

    // Save preference to localStorage
    localStorage.setItem('agroMarketMapLayer', layerType);
  };

  // Zoom controls
  const handleZoomIn = () => {
    if (olMapRef.current) {
      const view = olMapRef.current.getView();
      view.animate({ zoom: view.getZoom()! + 1, duration: 250 });
    }
  };

  const handleZoomOut = () => {
    if (olMapRef.current) {
      const view = olMapRef.current.getView();
      view.animate({ zoom: view.getZoom()! - 1, duration: 250 });
    }
  };

  // My Location button
  const handleMyLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setMapView({
            center: { lat: latitude, lng: longitude },
            zoom: 15
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  // Expose methods to parent components
  useImperativeHandle(ref, () => ({
    enableDrawPolygon,
    enableDrawLine,
    enableDrawBox,
    enableFreehandPolygon,
    enableFreehandLine,
    enableModify,
    clearDrawings,
    enableMeasureArea,
    enableMeasureDistance,
    clearMeasurements,
    deactivateTools,
    get activeTool() { return activeToolRef.current; },
    undo,
    redo,
    canUndo,
    canRedo,
    switchLayer,
    getDrawingCount,
    getDrawings,
    finishDrawing,
    cancelDrawing,
    isDrawingActive
  }));

  if (!isClient) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-muted">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mb-2"></div>
          <p className="text-sm text-muted-foreground">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Map Element - OpenLayers will render directly here */}
      <div
        ref={mapRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 0,
          touchAction: activeTool ? 'none' : 'auto',
          cursor: activeTool === 'draw-polygon' || activeTool === 'draw-polygon-freehand' || activeTool === 'draw-box' || activeTool === 'measure-area' ? 'crosshair' :
            activeTool === 'draw-line' || activeTool === 'draw-line-freehand' || activeTool === 'measure-distance' ? 'crosshair' :
              activeTool === 'modify' ? 'move' :
                'grab'
        }}
      />

      {/* Touch instruction banner – only visible on touch devices when a draw tool is active */}
      {isTouchDevice && activeTool && !activeTool.startsWith('measure') && (
        <div
          style={{
            position: 'fixed',
            bottom: '80px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1100,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: 'rgba(0,0,0,0.72)',
              color: '#fff',
              borderRadius: '999px',
              padding: '8px 18px',
              fontSize: '13px',
              fontFamily: 'sans-serif',
              whiteSpace: 'nowrap',
              backdropFilter: 'blur(6px)',
              boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
            }}
          >
            {activeTool === 'draw-polygon-freehand' || activeTool === 'draw-line-freehand'
              ? '✏️ Draw freely · Lift finger to finish'
              : activeTool === 'draw-box'
                ? '⬜ Tap & drag to draw box'
                : activeTool === 'modify'
                  ? '✋ Drag a vertex to edit'
                  : '👆 Tap to add points · Double-tap to finish'}
          </div>
        </div>
      )}

      {/* Drawing control buttons - visible when drawing is active */}
      {isDrawingActive() && (
        <div
          style={{
            position: 'fixed',
            bottom: '100px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1100,
            display: 'flex',
            gap: '8px',
            pointerEvents: 'auto',
          }}
        >
          <Button
            onClick={cancelDrawing}
            variant="outline"
            size="sm"
            className="h-10 px-4 bg-white hover:bg-red-50 border-red-200 text-red-600 hover:text-red-700 shadow-lg"
          >
            ✕ Cancelar
          </Button>
          <Button
            onClick={finishDrawing}
            variant="default"
            size="sm"
            className="h-10 px-4 bg-green-600 hover:bg-green-700 text-white shadow-lg"
          >
            ✓ Finalizar dibujo
          </Button>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-background/80 flex items-center justify-center z-[2000]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mb-2"></div>
            <p className="text-sm text-muted-foreground">Initializing map...</p>
          </div>
        </div>
      )}

      {/* Bottom Right Controls - My Location and Zoom Only */}
      <div className="fixed bottom-4 right-4 z-[1000] flex flex-col gap-2">
        {/* My Location - Detached Floating Button */}
        <Button
          variant="secondary"
          size="sm"
          onClick={handleMyLocation}
          className="h-12 w-12 rounded-full shadow-lg p-0 bg-white hover:bg-gray-100"
          title="My Location"
        >
          <Locate className="h-6 w-6 text-gray-700" />
        </Button>

        {/* Zoom Controls */}
        <div className="flex flex-col bg-background rounded-full shadow-lg overflow-hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomIn}
            className="h-12 w-12 rounded-none p-0 border-b"
            title="Zoom In"
          >
            <span className="text-2xl font-light">+</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleZoomOut}
            className="h-12 w-12 rounded-none p-0"
            title="Zoom Out"
          >
            <span className="text-2xl font-light">−</span>
          </Button>
        </div>
      </div>
    </>
  );
});
