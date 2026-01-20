"use client"

import { Location } from "@/lib/sensor-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Map, MapPin, AlertTriangle, CheckCircle, AlertCircle } from "lucide-react"

interface MapViewProps {
  locations: Location[]
  selectedLocation?: Location | null
  onSelectLocation?: (location: Location | null) => void
}

export function MapView({ locations, selectedLocation, onSelectLocation }: MapViewProps) {
  const getLocationStatus = (location: Location) => {
    const hasAlert = location.sensors.some((s) => s.status === "alert")
    const hasWarning = location.sensors.some((s) => s.status === "warning" || s.status === "offline")
    if (hasAlert) return "alert"
    if (hasWarning) return "warning"
    return "normal"
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "alert":
        return <AlertTriangle className="h-4 w-4 text-white" />
      case "warning":
        return <AlertCircle className="h-4 w-4 text-foreground" />
      default:
        return <CheckCircle className="h-4 w-4 text-white" />
    }
  }

  const getMarkerColor = (status: string) => {
    switch (status) {
      case "alert":
        return "bg-status-alert"
      case "warning":
        return "bg-status-warning"
      default:
        return "bg-status-normal"
    }
  }

  // Calculate relative positions for visual representation
  const getBounds = () => {
    const lats = locations.map((l) => l.coordinates.lat)
    const lngs = locations.map((l) => l.coordinates.lng)
    return {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs),
    }
  }

  const bounds = getBounds()
  const latRange = bounds.maxLat - bounds.minLat || 0.01
  const lngRange = bounds.maxLng - bounds.minLng || 0.01

  const getPosition = (location: Location) => {
    const x = ((location.coordinates.lng - bounds.minLng) / lngRange) * 80 + 10
    const y = 100 - (((location.coordinates.lat - bounds.minLat) / latRange) * 80 + 10)
    return { x, y }
  }

  const getAlertCount = (location: Location) => {
    return location.sensors.filter((s) => s.status === "alert").length
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-3">
          <CardTitle className="flex items-center gap-2 text-base font-semibold">
            <Map className="h-5 w-5 text-primary" />
            Location Overview
          </CardTitle>
          
          {/* Location Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {locations.map((location) => {
              const isSelected = selectedLocation?.id === location.id
              const alertCount = getAlertCount(location)
              return (
                <Button
                  key={location.id}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  className={`h-8 gap-1.5 text-xs ${!isSelected ? "bg-transparent" : ""}`}
                  onClick={() => onSelectLocation?.(isSelected ? null : location)}
                >
                  <MapPin className="h-3 w-3" />
                  <span className="truncate max-w-[120px]">{location.name}</span>
                  {alertCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="h-4 w-4 p-0 flex items-center justify-center text-[10px] ml-1"
                    >
                      {alertCount}
                    </Badge>
                  )}
                </Button>
              )
            })}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Map Container */}
        <div className="relative bg-muted/50 rounded-lg h-[200px] overflow-hidden border">
          {/* Grid pattern background */}
          <div 
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `
                linear-gradient(to right, var(--border) 1px, transparent 1px),
                linear-gradient(to bottom, var(--border) 1px, transparent 1px)
              `,
              backgroundSize: "40px 40px",
            }}
          />

          {/* Location Markers */}
          {locations.map((location) => {
            const status = getLocationStatus(location)
            const position = getPosition(location)
            const isSelected = selectedLocation?.id === location.id

            return (
              <button
                key={location.id}
                type="button"
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200 hover:scale-110 z-10 ${
                  isSelected ? "scale-125 z-20" : ""
                }`}
                style={{
                  left: `${position.x}%`,
                  top: `${position.y}%`,
                }}
                onClick={() => onSelectLocation?.(location)}
              >
                <div
                  className={`relative flex items-center justify-center w-10 h-10 rounded-full ${getMarkerColor(
                    status
                  )} shadow-lg ${isSelected ? "ring-4 ring-primary/50" : ""}`}
                >
                  {getStatusIcon(status)}
                  {/* Pulse animation for alerts */}
                  {status === "alert" && (
                    <span className="absolute inset-0 rounded-full bg-status-alert animate-ping opacity-50" />
                  )}
                </div>
                {/* Location label */}
                <div
                  className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-1 rounded bg-card border shadow-sm whitespace-nowrap text-xs font-medium ${
                    isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  } transition-opacity`}
                >
                  {location.name}
                </div>
              </button>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-4">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-status-normal" />
            <span>Normal</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-status-warning" />
            <span>Warning</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-status-alert" />
            <span>Alert</span>
          </div>
        </div>

        {/* Selected Location Info */}
        {selectedLocation && (
          <div className="mt-4 p-3 rounded-lg bg-muted/50 border">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-medium text-sm">{selectedLocation.name}</span>
            </div>
            <p className="text-xs text-muted-foreground mb-2">{selectedLocation.address}</p>
            <div className="flex gap-2 flex-wrap">
              {selectedLocation.sensors.map((sensor) => (
                <Badge
                  key={sensor.id}
                  variant="outline"
                  className={`text-xs ${
                    sensor.status === "alert"
                      ? "border-status-alert text-status-alert"
                      : sensor.status === "warning"
                      ? "border-status-warning text-status-warning"
                      : sensor.status === "offline"
                      ? "border-status-offline text-status-offline"
                      : "border-status-normal text-status-normal"
                  }`}
                >
                  {sensor.name}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
