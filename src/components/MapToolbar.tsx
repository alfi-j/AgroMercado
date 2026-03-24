"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Square,
  Minus,
  Box,
  Edit2,
  Trash2,
  Ruler,
  ArrowLeftRight,
  X,
  Globe,
  MapPin,
  Layers,
  Undo2,
  Redo2,
  Download,
  Check,
} from 'lucide-react';

interface MapToolbarProps {
  currentLayer: 'normal' | 'terrain' | 'satellite';
  onLayerChange: (layer: 'normal' | 'terrain' | 'satellite') => void;
  onDrawPolygon: () => void;
  onDrawLine: () => void;
  onDrawBox: () => void;
  onModify: () => void;
  onDelete: () => void;
  onMeasureArea: () => void;
  onMeasureDistance: () => void;
  onClearMeasurements: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onExport: () => void;
  activeTool: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onFinishDrawing?: () => void;
  onCancelDrawing?: () => void;
  isDrawingActive?: boolean;
}

const TOOL_LABELS: Record<string, string> = {
  'draw-polygon': 'Drawing Polygon — click to add points, double-click to finish',
  'draw-polygon-freehand': 'Freehand Polygon — draw freely',
  'draw-line': 'Drawing Line — click to add points, double-click to finish',
  'draw-line-freehand': 'Freehand Line — draw freely',
  'draw-box': 'Drawing Box — click and drag',
  'modify': 'Edit mode — drag vertices to reshape',
  'measure-area': 'Measuring Area — click to add points, double-click to finish',
  'measure-distance': 'Measuring Distance — click to add points, double-click to finish',
};

export function MapToolbar({
  currentLayer,
  onLayerChange,
  onDrawPolygon,
  onDrawLine,
  onDrawBox,
  onModify,
  onDelete,
  onMeasureArea,
  onMeasureDistance,
  onClearMeasurements,
  onUndo,
  onRedo,
  onExport,
  activeTool,
  canUndo,
  canRedo,
  onFinishDrawing,
  onCancelDrawing,
  isDrawingActive = false,
}: MapToolbarProps) {
  const isActive = (toolName: string) => activeTool === toolName;
  const activeLabel = activeTool ? TOOL_LABELS[activeTool] : null;

  return (
    <TooltipProvider>
      <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-[1000] flex flex-col items-center gap-2" style={{ pointerEvents: 'auto' }}>

        {/* Active tool hint + finish/cancel controls */}
        {activeTool && (
          <div className="flex items-center gap-2 bg-background/95 border rounded-full shadow-md px-3 py-1.5 backdrop-blur-sm">
            <Badge variant="secondary" className="text-xs font-normal max-w-[300px] truncate">
              {activeLabel ?? activeTool}
            </Badge>
            {isDrawingActive && activeTool !== 'modify' && (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={onCancelDrawing}
                >
                  <X className="w-3 h-3 mr-1" />
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 px-2 text-xs text-green-600 hover:text-green-700 hover:bg-green-50"
                  onClick={onFinishDrawing}
                >
                  <Check className="w-3 h-3 mr-1" />
                  Finish
                </Button>
              </>
            )}
            {activeTool === 'modify' && (
              <Button
                size="sm"
                variant="ghost"
                className="h-6 px-2 text-xs"
                onClick={onCancelDrawing}
              >
                <X className="w-3 h-3 mr-1" />
                Done
              </Button>
            )}
          </div>
        )}

        {/* Main toolbar */}
        <div className="bg-background border rounded-lg shadow-lg p-2 flex items-center gap-1 overflow-x-auto max-w-[95vw]">
          {/* Drawing Tools */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant={isActive('draw-polygon') ? 'default' : 'ghost'}
                  size="sm"
                  onClick={onDrawPolygon}
                  className={`h-10 w-10 p-0 ${isActive('draw-polygon') ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  <Square className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Draw Polygon (D)</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant={isActive('draw-line') ? 'default' : 'ghost'}
                  size="sm"
                  onClick={onDrawLine}
                  className={`h-10 w-10 p-0 ${isActive('draw-line') ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  <Minus className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Draw Line (L)</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant={isActive('draw-box') ? 'default' : 'ghost'}
                  size="sm"
                  onClick={onDrawBox}
                  className={`h-10 w-10 p-0 ${isActive('draw-box') ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  <Box className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Draw Rectangle (B)</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant={isActive('modify') ? 'default' : 'ghost'}
                  size="sm"
                  onClick={onModify}
                  className={`h-10 w-10 p-0 ${isActive('modify') ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  <Edit2 className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Edit Features (M)</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onDelete}
                  className="h-10 w-10 p-0 hover:bg-destructive hover:text-destructive-foreground"
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Delete All Drawings</p></TooltipContent>
            </Tooltip>
          </div>

          <Separator orientation="vertical" className="h-6 mx-2 flex-shrink-0" />

          {/* Measurement Tools */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={isActive('measure-area') ? 'default' : 'ghost'}
                  size="sm"
                  onClick={onMeasureArea}
                  className={`h-10 w-10 p-0 ${isActive('measure-area') ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  <Ruler className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Measure Area (A)</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={isActive('measure-distance') ? 'default' : 'ghost'}
                  size="sm"
                  onClick={onMeasureDistance}
                  className={`h-10 w-10 p-0 ${isActive('measure-distance') ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  <ArrowLeftRight className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Measure Distance (S)</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClearMeasurements}
                  className="h-10 w-10 p-0"
                >
                  <X className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Clear Measurements</p></TooltipContent>
            </Tooltip>
          </div>

          <Separator orientation="vertical" className="h-6 mx-2 flex-shrink-0" />

          {/* Layer Controls */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentLayer === 'normal' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => onLayerChange('normal')}
                  className={`h-10 w-10 p-0 ${currentLayer === 'normal' ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  <Globe className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Normal View</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentLayer === 'terrain' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => onLayerChange('terrain')}
                  className={`h-10 w-10 p-0 ${currentLayer === 'terrain' ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  <MapPin className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Terrain View</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={currentLayer === 'satellite' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => onLayerChange('satellite')}
                  className={`h-10 w-10 p-0 ${currentLayer === 'satellite' ? 'bg-primary text-primary-foreground' : ''}`}
                >
                  <Layers className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Satellite View</p></TooltipContent>
            </Tooltip>
          </div>

          <Separator orientation="vertical" className="h-6 mx-2 flex-shrink-0" />

          {/* Utility Tools */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onUndo}
                  disabled={!canUndo}
                  className={`h-10 w-10 p-0 ${!canUndo ? 'opacity-40' : ''}`}
                >
                  <Undo2 className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Undo (Ctrl+Z)</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRedo}
                  disabled={!canRedo}
                  className={`h-10 w-10 p-0 ${!canRedo ? 'opacity-40' : ''}`}
                >
                  <Redo2 className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Redo (Ctrl+Y)</p></TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onExport}
                  className="h-10 w-10 p-0"
                >
                  <Download className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent><p>Export GeoJSON</p></TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
