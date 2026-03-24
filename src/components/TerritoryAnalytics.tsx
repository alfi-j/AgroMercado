"use client";

import React from 'react';
import { useMap } from '@/contexts/MapContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  FaSeedling, 
  FaChartPie, 
  FaRuler, 
  FaMapMarkerAlt,
  FaLeaf,
  FaCalendarAlt
} from 'react-icons/fa';

export function TerritoryAnalytics() {
  const { fields, calculateTotalArea, getFieldArea } = useMap();

  // Calculate statistics
  const totalArea = calculateTotalArea();
  const activeFields = fields.filter(f => f.status === 'active').length;
  const plannedFields = fields.filter(f => f.status === 'planned').length;
  const inactiveFields = fields.filter(f => f.status === 'inactive').length;
  
  // Crop distribution
  const cropDistribution: Record<string, { count: number; area: number }> = {};
  fields.forEach(field => {
    const crop = field.cropType || 'Unknown';
    if (!cropDistribution[crop]) {
      cropDistribution[crop] = { count: 0, area: 0 };
    }
    cropDistribution[crop].count += 1;
    cropDistribution[crop].area += field.area;
  });

  // Sector statistics
  const totalSectors = fields.reduce((sum, field) => sum + field.sectors.length, 0);
  const activeSectors = fields.reduce(
    (sum, field) => sum + field.sectors.filter(s => s.status === 'active').length, 
    0
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Summary Cards */}
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <FaRuler className="w-5 h-5 text-primary" />
              Area Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Area</span>
                <span className="text-2xl font-bold">{totalArea.toFixed(2)} ha</span>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Active Fields</span>
                  <span className="font-medium">{activeFields}</span>
                </div>
                <Progress value={(activeFields / Math.max(fields.length, 1)) * 100} className="h-2" />
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Planned Fields</span>
                  <span className="font-medium">{plannedFields}</span>
                </div>
                <Progress value={(plannedFields / Math.max(fields.length, 1)) * 100} className="h-2" />
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Inactive Fields</span>
                  <span className="font-medium">{inactiveFields}</span>
                </div>
                <Progress value={(inactiveFields / Math.max(fields.length, 1)) * 100} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <FaSeedling className="w-5 h-5 text-primary" />
              Sector Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Sectors</span>
                <span className="text-xl font-bold">{totalSectors}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active Sectors</span>
                <span className="text-xl font-bold text-green-600">{activeSectors}</span>
              </div>
              <div className="pt-2">
                <Progress 
                  value={(activeSectors / Math.max(totalSectors, 1)) * 100} 
                  className="h-3"
                />
                <div className="text-xs text-muted-foreground mt-1 text-center">
                  {Math.round((activeSectors / Math.max(totalSectors, 1)) * 100)}% Active
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Crop Distribution */}
      <div className="space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <FaChartPie className="w-5 h-5 text-primary" />
              Crop Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(cropDistribution).map(([crop, stats]) => (
                <div key={crop} className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium">{crop}</h3>
                    <span className="text-sm bg-primary/10 text-primary px-2 py-1 rounded">
                      {stats.count} fields
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Area:</span>
                      <span className="font-medium">{stats.area.toFixed(2)} ha</span>
                    </div>
                    <Progress 
                      value={(stats.area / totalArea) * 100} 
                      className="h-2"
                    />
                  </div>
                </div>
              ))}
              
              {Object.keys(cropDistribution).length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No crop data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <FaLeaf className="w-5 h-5 text-primary" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-2 bg-muted/50 rounded">
                <FaCalendarAlt className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">3 fields updated this week</p>
                  <p className="text-xs text-muted-foreground">Last update: Today</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-2 bg-muted/50 rounded">
                <FaMapMarkerAlt className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">2 new sectors added</p>
                  <p className="text-xs text-muted-foreground">In Main Farm Field</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-2 bg-muted/50 rounded">
                <FaSeedling className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Harvest season approaching</p>
                  <p className="text-xs text-muted-foreground">Maize fields ready in 30 days</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Field List */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Field Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3">Field Name</th>
                    <th className="text-left py-2 px-3">Area (ha)</th>
                    <th className="text-left py-2 px-3">Crop Type</th>
                    <th className="text-left py-2 px-3">Status</th>
                    <th className="text-left py-2 px-3">Sectors</th>
                    <th className="text-left py-2 px-3">Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map(field => (
                    <tr key={field.id} className="border-b hover:bg-muted/50">
                      <td className="py-2 px-3 font-medium">{field.name}</td>
                      <td className="py-2 px-3">{field.area.toFixed(2)}</td>
                      <td className="py-2 px-3">{field.cropType || 'Not specified'}</td>
                      <td className="py-2 px-3">
                        <span className={`px-2 py-1 rounded text-xs ${
                          field.status === 'active' ? 'bg-green-100 text-green-800' :
                          field.status === 'planned' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {field.status.charAt(0).toUpperCase() + field.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-2 px-3">{field.sectors.length}</td>
                      <td className="py-2 px-3 text-sm text-muted-foreground">
                        {new Date(field.updatedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {fields.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No fields available. Add your first field to get started.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}