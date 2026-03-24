"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  MapPin, 
  Navigation, 
  RotateCcw,
  Check,
  X,
  AlertCircle,
  Info
} from 'lucide-react';
import { 
  validateCoordinates, 
  formatCoordinates,
  parseCoordinates,
  PRESET_LOCATIONS,
  Coordinates
} from '@/lib/map-utils';

interface ManualPositionerProps {
  currentPosition?: Coordinates;
  onPositionChange: (coordinates: Coordinates) => void;
  className?: string;
}

export function ManualPositioner({ 
  currentPosition,
  onPositionChange,
  className = ""
}: ManualPositionerProps) {
  const [lat, setLat] = useState<string>('');
  const [lng, setLng] = useState<string>('');
  const [coordinateString, setCoordinateString] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [useDecimalDegrees, setUseDecimalDegrees] = useState<boolean>(true);

  // Initialize with current position if provided
  useEffect(() => {
    if (currentPosition) {
      setLat(currentPosition.lat.toString());
      setLng(currentPosition.lng.toString());
      setCoordinateString(`${currentPosition.lat}, ${currentPosition.lng}`);
      setValidationError(null);
    }
  }, [currentPosition]);

  const validateAndSetPosition = (latitude: string, longitude: string) => {
    const latNum = parseFloat(latitude);
    const lngNum = parseFloat(longitude);
    
    if (isNaN(latNum) || isNaN(lngNum)) {
      setValidationError('Please enter valid numbers for both coordinates');
      return false;
    }

    const validation = validateCoordinates(latNum, lngNum);
    if (!validation.isValid) {
      setValidationError(validation.error || 'Invalid coordinates');
      return false;
    }

    setValidationError(null);
    setSuccessMessage(`Position set to ${formatCoordinates(latNum, lngNum)}`);
    onPositionChange({ lat: latNum, lng: lngNum });
    
    // Clear success message after 3 seconds
    setTimeout(() => setSuccessMessage(null), 3000);
    return true;
  };

  const handleLatChange = (value: string) => {
    setLat(value);
    setValidationError(null);
    setSuccessMessage(null);
  };

  const handleLngChange = (value: string) => {
    setLng(value);
    setValidationError(null);
    setSuccessMessage(null);
  };

  const handleCoordinateStringChange = (value: string) => {
    setCoordinateString(value);
    setValidationError(null);
    setSuccessMessage(null);
    
    // Try to parse the coordinate string
    const parsed = parseCoordinates(value);
    if (parsed) {
      setLat(parsed.lat.toString());
      setLng(parsed.lng.toString());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (useDecimalDegrees) {
      validateAndSetPosition(lat, lng);
    } else {
      // Parse coordinate string
      const parsed = parseCoordinates(coordinateString);
      if (parsed) {
        validateAndSetPosition(parsed.lat.toString(), parsed.lng.toString());
      } else {
        setValidationError('Unable to parse coordinate format. Please use decimal degrees or DMS format.');
      }
    }
  };

  const handlePresetSelect = (presetIndex: string) => {
    const preset = PRESET_LOCATIONS[parseInt(presetIndex)];
    if (preset) {
      setLat(preset.coordinates.lat.toString());
      setLng(preset.coordinates.lng.toString());
      setCoordinateString(`${preset.coordinates.lat}, ${preset.coordinates.lng}`);
      validateAndSetPosition(
        preset.coordinates.lat.toString(), 
        preset.coordinates.lng.toString()
      );
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setValidationError('Geolocation is not supported by your browser');
      return;
    }

    // Show loading state
    setValidationError(null);
    setSuccessMessage('Getting your current location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLat(latitude.toString());
        setLng(longitude.toString());
        setCoordinateString(`${latitude}, ${longitude}`);
        setSuccessMessage(null); // Clear loading message
        validateAndSetPosition(latitude.toString(), longitude.toString());
      },
      (error) => {
        setSuccessMessage(null); // Clear loading message
        let errorMessage = 'Unable to get current location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location services in your browser settings.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable. Try again or use manual positioning.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out. Try again or use manual positioning.';
            break;
          default:
            errorMessage = 'An unexpected error occurred while getting your location.';
        }
        
        setValidationError(errorMessage);
        
        // Auto-show manual positioner after error
        setTimeout(() => {
          setValidationError(null);
        }, 5000);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes cache
      }
    );
  };

  const handleReset = () => {
    setLat('');
    setLng('');
    setCoordinateString('');
    setValidationError(null);
    setSuccessMessage(null);
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Manual Positioning
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Toggle between input methods */}
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Input Method</Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant={useDecimalDegrees ? "default" : "outline"}
                size="sm"
                onClick={() => setUseDecimalDegrees(true)}
                className="h-8 px-3"
              >
                Decimal Degrees
              </Button>
              <Button
                type="button"
                variant={!useDecimalDegrees ? "default" : "outline"}
                size="sm"
                onClick={() => setUseDecimalDegrees(false)}
                className="h-8 px-3"
              >
                Coordinate String
              </Button>
            </div>
          </div>

          {useDecimalDegrees ? (
            // Decimal Degrees Input
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude">Latitude</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  placeholder="-90 to 90"
                  value={lat}
                  onChange={(e) => handleLatChange(e.target.value)}
                  className={validationError && lat ? "border-destructive" : ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="longitude">Longitude</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  placeholder="-180 to 180"
                  value={lng}
                  onChange={(e) => handleLngChange(e.target.value)}
                  className={validationError && lng ? "border-destructive" : ""}
                />
              </div>
            </div>
          ) : (
            // Coordinate String Input
            <div className="space-y-2">
              <Label htmlFor="coordinate-string">Coordinate String</Label>
              <Input
                id="coordinate-string"
                placeholder="e.g., 40.7128, -74.0060 or 40°42'46&quot;N 74°00'22&quot;W"
                value={coordinateString}
                onChange={(e) => handleCoordinateStringChange(e.target.value)}
                className={validationError && coordinateString ? "border-destructive" : ""}
              />
              <p className="text-xs text-muted-foreground">
                Supports: Decimal degrees (40.7128, -74.0060) or DMS (40°42'46&quot;N 74°00'22&quot;W)
              </p>
            </div>
          )}

          {/* Validation Error */}
          {validationError && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-md">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span className="text-sm">{validationError}</span>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="flex items-center gap-2 p-3 bg-success/10 text-success rounded-md">
              <Check className="h-4 w-4 flex-shrink-0" />
              <span className="text-sm">{successMessage}</span>
            </div>
          )}

          {/* Action Buttons */}
          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-2">
            <Button 
              type="submit" 
              className="flex-1 min-w-[120px]"
              disabled={!!validationError}
            >
              <Navigation className="h-4 w-4 mr-2" />
              Set Position
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleGetCurrentLocation}
              className="flex-1 min-w-[120px]"
            >
              <MapPin className="h-4 w-4 mr-2" />
              Use My Location
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              title="Reset form"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>

          {/* Preset Locations */}
          <div className="pt-2">
            <Label className="text-sm font-medium mb-2 block">Quick Presets</Label>
            <Select onValueChange={handlePresetSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Select a preset location" />
              </SelectTrigger>
              <SelectContent>
                {PRESET_LOCATIONS.map((preset, index) => (
                  <SelectItem key={index} value={index.toString()}>
                    <div className="flex flex-col">
                      <span>{preset.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {preset.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Info Box */}
          <div className="p-3 bg-muted rounded-md">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="text-xs text-muted-foreground">
                <p className="mb-1"><strong>Coordinate Ranges:</strong></p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Latitude: -90 to 90 (South to North)</li>
                  <li>Longitude: -180 to 180 (West to East)</li>
                </ul>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}