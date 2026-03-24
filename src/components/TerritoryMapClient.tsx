"use client";

import React, { useState, useRef } from 'react';
import { useMap } from '@/contexts/MapContext';
import { TerritoryAnalytics } from './TerritoryAnalytics';
import { OpenLayersMap, OpenLayersMapApi } from './OpenLayersMap';
import { LocationSearch } from './LocationSearch';
import { MapToolbar } from './MapToolbar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FaInfoCircle, FaChartBar, FaDrawPolygon, FaSlash, FaSquare, FaSearchPlus, FaTrash, FaSave } from 'react-icons/fa';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SearchResult } from '@/lib/map-utils';
import { Coordinates, Sector } from '@/lib/data';

// Error boundary for map errors
class MapErrorBoundary extends React.Component<{
  children: React.ReactNode;
  onReset?: () => void;
  retryCount: number;
}, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: React.ReactNode; onReset?: () => void; retryCount: number }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Map Component Error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      const canRetry = this.props.retryCount < 3;

      return (
        <div className="flex items-center justify-center h-full bg-muted rounded-lg p-8">
          <div className="text-center max-w-md">
            <div className="text-3xl mb-4">🗺️</div>
            <h3 className="text-xl font-semibold mb-2">Map Loading Error</h3>
            <p className="text-muted-foreground mb-4 text-sm">
              {this.state.error?.message || 'Failed to initialize map component'}
            </p>

            {canRetry ? (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Attempt {this.props.retryCount + 1} of 3
                </p>
                <div className="flex gap-2 justify-center">
                  <Button onClick={this.handleRetry}>
                    Try Again
                  </Button>
                  <Button variant="outline" onClick={() => window.location.reload()}>
                    Reload Page
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground mb-4">
                  Maximum retry attempts reached
                </p>
                <Button onClick={() => window.location.reload()}>
                  Reload Page
                </Button>
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface SaveTerritoryForm {
  name: string;
  cropType: string;
  status: 'active' | 'inactive' | 'planned';
}

export function TerritoryMapClient() {
  const { fields, mapView, setMapView, selectedField, setSelectedField, addField } = useMap();
  const [isMapReady, setIsMapReady] = useState(false);
  const [showDetailsSheet, setShowDetailsSheet] = useState(false);
  const [showAnalyticsSheet, setShowAnalyticsSheet] = useState(false);
  const mapApiRef = useRef<OpenLayersMapApi>(null);
  const [currentLayer, setCurrentLayer] = useState<'normal' | 'terrain' | 'satellite'>('normal');
  const [drawings, setDrawings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('details');

  // Reactive state driven by map callbacks
  const [activeTool, setActiveTool] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Save as Territory dialog state
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [pendingDrawing, setPendingDrawing] = useState<any | null>(null);
  const [saveForm, setSaveForm] = useState<SaveTerritoryForm>({
    name: '',
    cropType: '',
    status: 'planned'
  });

  const resetMap = () => setIsMapReady(false);

  const handleMapReady = () => setIsMapReady(true);

  const handleActiveToolChange = (tool: string | null) => setActiveTool(tool);

  const handleUndoRedoChange = (canU: boolean, canR: boolean) => {
    setCanUndo(canU);
    setCanRedo(canR);
  };

  const handleFieldSelect = (fieldId: string) => {
    const field = fields.find(f => f.id === fieldId);
    if (field) {
      setSelectedField(field);
      setShowDetailsSheet(true);
    }
  };

  const handleLocationSelect = (result: SearchResult) => {
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    if (!isNaN(lat) && !isNaN(lon)) {
      setMapView({ center: { lat, lng: lon }, zoom: 12 });
    }
  };

  const handleDrawingsChange = (newDrawings: any[]) => {
    setDrawings(newDrawings);
  };

  // Called when a polygon/box drawing is completed
  const handleNewDrawing = (drawing: any) => {
    // Only show save dialog for polygon shapes (not lines)
    const shapeType = drawing.properties?.shapeType;
    if (shapeType === 'polygon' || shapeType === 'polygon-freehand' || shapeType === 'box') {
      setPendingDrawing(drawing);
      setSaveDialogOpen(true);
    }
  };

  // Convert GeoJSON polygon coordinates to Coordinates[] boundary
  const extractBoundary = (drawing: any): Coordinates[] => {
    const coords = drawing.geometry?.coordinates?.[0] as [number, number][] | undefined;
    if (!coords) return [];
    // GeoJSON is [lng, lat], Coordinates is {lat, lng}
    return coords.slice(0, -1).map(([lng, lat]) => ({ lat, lng }));
  };

  const computeCenter = (boundary: Coordinates[]): Coordinates => {
    if (boundary.length === 0) return { lat: 0, lng: 0 };
    return {
      lat: boundary.reduce((s, c) => s + c.lat, 0) / boundary.length,
      lng: boundary.reduce((s, c) => s + c.lng, 0) / boundary.length,
    };
  };

  const handleSaveAsTerritory = () => {
    if (!pendingDrawing || !saveForm.name.trim()) return;

    const boundary = extractBoundary(pendingDrawing);
    const center = computeCenter(boundary);
    const areaHa: number = pendingDrawing.properties?.areaHa ?? 0;
    const now = new Date().toISOString();

    const sectorId = `sector_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const fieldId = `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const newSector: Sector = {
      id: sectorId,
      fieldId,
      name: `${saveForm.name.trim()} - Sector 1`,
      boundary,
      cropType: saveForm.cropType.trim() || undefined,
      area: areaHa,
      status: saveForm.status,
      color: '#3b82f6',
      createdAt: now,
      updatedAt: now,
    };

    addField({
      name: saveForm.name.trim(),
      ownerId: 'current-user',
      center,
      area: areaHa,
      boundary,
      cropType: saveForm.cropType.trim() || undefined,
      status: saveForm.status,
      sectors: [newSector],
    });

    setSaveDialogOpen(false);
    setPendingDrawing(null);
    setSaveForm({ name: '', cropType: '', status: 'planned' });
    setActiveTab('details');
    setShowDetailsSheet(true);
  };

  const handleZoomToDrawing = (drawing: any) => {
    if (!drawing.geometry?.coordinates) return;

    let coords: number[][] = [];
    if (drawing.geometry.type === 'Polygon') {
      coords = drawing.geometry.coordinates[0];
    } else if (drawing.geometry.type === 'LineString') {
      coords = drawing.geometry.coordinates;
    } else if (drawing.geometry.type === 'Point') {
      coords = [drawing.geometry.coordinates];
    }

    if (coords.length > 0) {
      const lats = coords.map((c: number[]) => c[1]);
      const lons = coords.map((c: number[]) => c[0]);
      setMapView({
        center: {
          lat: (Math.min(...lats) + Math.max(...lats)) / 2,
          lng: (Math.min(...lons) + Math.max(...lons)) / 2
        },
        zoom: 15
      });
    }
  };

  const handleDeleteDrawing = (drawingId: string) => {
    setDrawings(prev => prev.filter(d => d.id !== drawingId));
  };

  // Toolbar handlers
  const handleDrawPolygon = () => mapApiRef.current?.enableDrawPolygon();
  const handleDrawLine = () => mapApiRef.current?.enableDrawLine();
  const handleDrawBox = () => mapApiRef.current?.enableDrawBox();
  const handleModify = () => mapApiRef.current?.enableModify();

  const handleDelete = () => {
    const count = mapApiRef.current?.getDrawingCount() || 0;
    if (count === 0) return;
    if (window.confirm(`Delete all ${count} drawing(s)?`)) {
      mapApiRef.current?.clearDrawings();
    }
  };

  const handleMeasureArea = () => mapApiRef.current?.enableMeasureArea();
  const handleMeasureDistance = () => mapApiRef.current?.enableMeasureDistance();
  const handleClearMeasurements = () => mapApiRef.current?.clearMeasurements();

  const handleLayerChange = (layer: 'normal' | 'terrain' | 'satellite') => {
    setCurrentLayer(layer);
    mapApiRef.current?.switchLayer?.(layer);
  };

  const handleUndo = () => mapApiRef.current?.undo();
  const handleRedo = () => mapApiRef.current?.redo();

  const handleExport = () => {
    import('@/lib/openlayers-utils').then(({ exportToGeoJSON }) => {
      const currentDrawings = mapApiRef.current?.getDrawings() || [];
      exportToGeoJSON(fields, 'territory-export.geojson', currentDrawings.length > 0 ? currentDrawings : undefined);
    });
  };

  const getDrawingLabel = (drawing: any, idx: number) => {
    const shape = drawing.properties?.shapeType || drawing.geometry?.type || 'Drawing';
    const areaHa = drawing.properties?.areaHa;
    const lengthM = drawing.properties?.lengthM;
    let detail = '';
    if (areaHa != null) detail = ` · ${areaHa.toFixed(2)} ha`;
    else if (lengthM != null) detail = ` · ${lengthM >= 1000 ? (lengthM / 1000).toFixed(2) + ' km' : Math.round(lengthM) + ' m'}`;
    return { label: `Drawing ${idx + 1}`, sublabel: `${shape}${detail}` };
  };

  return (
    <>
      {/* Full-page Map Container */}
      <div className="fixed inset-0 z-0">
        <MapErrorBoundary retryCount={0} onReset={resetMap}>
          <OpenLayersMap
            ref={mapApiRef}
            mapView={mapView}
            fields={fields}
            selectedField={selectedField}
            onFieldSelect={handleFieldSelect}
            onMapReady={handleMapReady}
            drawings={drawings}
            onDrawingsChange={handleDrawingsChange}
            onActiveToolChange={handleActiveToolChange}
            onUndoRedoChange={handleUndoRedoChange}
            onNewDrawing={handleNewDrawing}
            showDetailsSheet={showDetailsSheet}
            setShowDetailsSheet={setShowDetailsSheet}
            showAnalyticsSheet={showAnalyticsSheet}
            setShowAnalyticsSheet={setShowAnalyticsSheet}
          />
        </MapErrorBoundary>
      </div>

      {/* Floating Control Buttons - Top Right */}
      <div className="fixed top-20 right-4 z-[50] flex gap-2">
        <Sheet open={showDetailsSheet} onOpenChange={setShowDetailsSheet}>
          <SheetTrigger asChild>
            <Button variant="secondary" size="sm" className="gap-2">
              <FaInfoCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Details</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-lg">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <FaInfoCircle className="w-5 h-5" />
                Territory Map Information
              </SheetTitle>
            </SheetHeader>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="details">Field Details</TabsTrigger>
                <TabsTrigger value="drawings">
                  Drawings ({drawings.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="details">
                <ScrollArea className="h-[calc(100vh-12rem)] pr-4">
                  {selectedField ? (
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <h3 className="font-semibold">Basic Information</h3>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Name:</span>
                            <span className="ml-2 font-medium">{selectedField.name}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Area:</span>
                            <span className="ml-2 font-medium">{selectedField.area.toFixed(2)} hectares</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Crop Type:</span>
                            <span className="ml-2 font-medium">{selectedField.cropType || 'Not specified'}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Status:</span>
                            <span className={`ml-2 font-medium px-2 py-1 rounded text-xs ${
                              selectedField.status === 'active' ? 'bg-green-100 text-green-800' :
                              selectedField.status === 'planned' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {selectedField.status.charAt(0).toUpperCase() + selectedField.status.slice(1)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-semibold">Dates</h3>
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Created:</span>
                            <span className="ml-2 font-medium">
                              {new Date(selectedField.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Last Updated:</span>
                            <span className="ml-2 font-medium">
                              {new Date(selectedField.updatedAt).toLocaleDateString()}
                            </span>
                          </div>
                          {selectedField.plantingDate && (
                            <div>
                              <span className="text-muted-foreground">Planting Date:</span>
                              <span className="ml-2 font-medium">
                                {new Date(selectedField.plantingDate).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="font-semibold">Sectors ({selectedField.sectors.length})</h3>
                        <div className="grid grid-cols-1 gap-3">
                          {selectedField.sectors.map(sector => (
                            <Card key={sector.id} className="p-3">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="font-medium">{sector.name}</h4>
                                  <div className="text-xs text-muted-foreground mt-1 space-y-1">
                                    <div>Crop: {sector.cropType || 'Not specified'}</div>
                                    <div>Area: {sector.area.toFixed(2)} ha</div>
                                    <div>Status: {sector.status}</div>
                                  </div>
                                </div>
                                <div
                                  className="w-4 h-4 rounded-full ml-2 mt-1"
                                  style={{ backgroundColor: sector.color }}
                                />
                              </div>
                              {sector.notes && (
                                <div className="mt-2 text-xs text-muted-foreground border-t pt-2">
                                  {sector.notes}
                                </div>
                              )}
                            </Card>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-4">
                        <Button className="w-full">Edit Field</Button>
                        <Button variant="outline" className="w-full">Add Sector</Button>
                        <Button variant="outline" className="w-full">View Schedule</Button>
                        <Button variant="destructive" className="w-full">Delete Field</Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      Select a field from the map to view details
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="drawings">
                <ScrollArea className="h-[calc(100vh-12rem)] pr-4">
                  <div className="py-4 space-y-4">
                    {drawings.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                        <FaDrawPolygon className="w-12 h-12 mx-auto mb-2 opacity-20" />
                        <p>No drawings yet</p>
                        <p className="text-xs mt-1">Use tools in the bottom toolbar to start drawing</p>
                        <p className="text-xs mt-1 font-mono opacity-60">Press D (polygon) · L (line) · B (box)</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        {drawings.map((drawing, idx) => {
                          const { label, sublabel } = getDrawingLabel(drawing, idx);
                          const isPolygon = drawing.geometry?.type === 'Polygon';
                          return (
                            <Card key={drawing.id || idx} className="p-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="p-2 bg-muted rounded">
                                    {isPolygon
                                      ? <FaDrawPolygon className="text-blue-500" />
                                      : drawing.geometry?.type === 'LineString'
                                        ? <FaSlash className="text-green-500" />
                                        : <FaSquare className="text-purple-500" />}
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-medium">{label}</h4>
                                    <p className="text-xs text-muted-foreground">{sublabel}</p>
                                  </div>
                                </div>
                                <div className="flex gap-1">
                                  {isPolygon && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                                      onClick={() => {
                                        setPendingDrawing(drawing);
                                        setSaveDialogOpen(true);
                                      }}
                                      title="Save as Territory"
                                    >
                                      <FaSave className="w-3 h-3" />
                                    </Button>
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => handleZoomToDrawing(drawing)}
                                    title="Zoom to Drawing"
                                  >
                                    <FaSearchPlus className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive hover:text-destructive"
                                    onClick={() => handleDeleteDrawing(drawing.id)}
                                    title="Delete Drawing"
                                  >
                                    <FaTrash className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    )}

                    {drawings.length > 0 && (
                      <div className="pt-4 border-t">
                        <Button
                          variant="outline"
                          className="w-full gap-2"
                          onClick={() => mapApiRef.current?.clearDrawings()}
                        >
                          <FaTrash className="w-4 h-4" />
                          Clear All Drawings
                        </Button>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </SheetContent>
        </Sheet>

        {/* Analytics Toggle */}
        <Sheet open={showAnalyticsSheet} onOpenChange={setShowAnalyticsSheet}>
          <SheetTrigger asChild>
            <Button variant="secondary" size="sm" className="gap-2">
              <FaChartBar className="w-4 h-4" />
              <span className="hidden sm:inline">Analytics</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-lg">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <FaChartBar className="w-5 h-5" />
                Territory Analytics
              </SheetTitle>
            </SheetHeader>
            <ScrollArea className="h-[calc(100vh-8rem)] pr-4">
              <div className="py-4">
                <TerritoryAnalytics />
              </div>
            </ScrollArea>
          </SheetContent>
        </Sheet>
      </div>

      {/* Search Toolbar - Top Left */}
      <div className="fixed top-20 left-4 z-[50] pointer-events-none">
        <div className="w-80">
          <LocationSearch
            onLocationSelect={handleLocationSelect}
            placeholder="Search locations..."
            className="pointer-events-auto"
          />
        </div>
      </div>

      {/* Bottom Toolbar */}
      <MapToolbar
        currentLayer={currentLayer}
        onLayerChange={handleLayerChange}
        onDrawPolygon={handleDrawPolygon}
        onDrawLine={handleDrawLine}
        onDrawBox={handleDrawBox}
        onModify={handleModify}
        onDelete={handleDelete}
        onMeasureArea={handleMeasureArea}
        onMeasureDistance={handleMeasureDistance}
        onClearMeasurements={handleClearMeasurements}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onExport={handleExport}
        activeTool={activeTool}
        canUndo={canUndo}
        canRedo={canRedo}
        onFinishDrawing={() => mapApiRef.current?.finishDrawing()}
        onCancelDrawing={() => mapApiRef.current?.cancelDrawing()}
        isDrawingActive={activeTool !== null && activeTool !== 'modify'}
      />

      {/* Save as Territory Dialog */}
      <Dialog open={saveDialogOpen} onOpenChange={(open) => {
        setSaveDialogOpen(open);
        if (!open) setPendingDrawing(null);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FaSave className="w-4 h-4 text-green-600" />
              Save as Territory
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {pendingDrawing?.properties?.areaHa != null && (
              <div className="bg-muted rounded-md px-3 py-2 text-sm text-muted-foreground">
                Area: <span className="font-medium text-foreground">
                  {pendingDrawing.properties.areaHa.toFixed(2)} ha
                </span>
                {pendingDrawing.properties.perimeterM != null && (
                  <span className="ml-3">
                    Perimeter: <span className="font-medium text-foreground">
                      {pendingDrawing.properties.perimeterM >= 1000
                        ? `${(pendingDrawing.properties.perimeterM / 1000).toFixed(2)} km`
                        : `${Math.round(pendingDrawing.properties.perimeterM)} m`}
                    </span>
                  </span>
                )}
              </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="territory-name">Territory Name *</Label>
              <Input
                id="territory-name"
                placeholder="e.g. North Field, Corn Plot A"
                value={saveForm.name}
                onChange={e => setSaveForm(f => ({ ...f, name: e.target.value }))}
                autoFocus
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="crop-type">Crop Type</Label>
              <Input
                id="crop-type"
                placeholder="e.g. Corn, Wheat, Soybeans"
                value={saveForm.cropType}
                onChange={e => setSaveForm(f => ({ ...f, cropType: e.target.value }))}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="status">Status</Label>
              <Select
                value={saveForm.status}
                onValueChange={v => setSaveForm(f => ({ ...f, status: v as SaveTerritoryForm['status'] }))}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planned">Planned</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSaveDialogOpen(false);
                setPendingDrawing(null);
              }}
            >
              Keep as Drawing
            </Button>
            <Button
              onClick={handleSaveAsTerritory}
              disabled={!saveForm.name.trim()}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <FaSave className="w-4 h-4 mr-2" />
              Save Territory
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
