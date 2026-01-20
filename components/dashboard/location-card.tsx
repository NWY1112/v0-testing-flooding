"use client"

import { Location } from "@/lib/sensor-data"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, ChevronRight, AlertTriangle, CheckCircle } from "lucide-react"

interface LocationCardProps {
  location: Location
  onSelect?: (location: Location) => void
}

export function LocationCard({ location, onSelect }: LocationCardProps) {
  const alertCount = location.sensors.filter((s) => s.status === "alert").length
  const warningCount = location.sensors.filter((s) => s.status === "warning").length
  const offlineCount = location.sensors.filter((s) => s.status === "offline").length
  const normalCount = location.sensors.filter((s) => s.status === "normal").length

  const hasIssues = alertCount > 0 || warningCount > 0 || offlineCount > 0

  return (
    <Card
      className={`hover:shadow-md transition-shadow cursor-pointer ${
        alertCount > 0 ? "border-l-4 border-l-status-alert" : ""
      }`}
      onClick={() => onSelect?.(location)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          {/* Left: Location Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {hasIssues ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-status-warning" />
              ) : (
                <CheckCircle className="h-4 w-4 shrink-0 text-status-normal" />
              )}
              <h3 className="font-semibold text-foreground truncate">{location.name}</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3 flex items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{location.address}</span>
            </p>
            
            {/* Status Badges */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <Badge variant="outline" className="text-xs px-2 py-0.5">
                {location.sensors.length} Sensors
              </Badge>
              {alertCount > 0 && (
                <Badge className="bg-status-alert text-white text-xs px-2 py-0.5">
                  {alertCount} Alert
                </Badge>
              )}
              {warningCount > 0 && (
                <Badge className="bg-status-warning text-foreground text-xs px-2 py-0.5">
                  {warningCount} Warning
                </Badge>
              )}
              {offlineCount > 0 && (
                <Badge className="bg-status-offline text-white text-xs px-2 py-0.5">
                  {offlineCount} Offline
                </Badge>
              )}
              {normalCount > 0 && (
                <Badge className="bg-status-normal/20 text-status-normal text-xs px-2 py-0.5">
                  {normalCount} Normal
                </Badge>
              )}
            </div>
          </div>

          {/* Right: Sensor Grid and Action */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            {/* Sensor Status Grid */}
            <div className="grid grid-cols-5 gap-1">
              {location.sensors.map((sensor) => (
                <div
                  key={sensor.id}
                  className={`w-3 h-3 rounded-full ${
                    sensor.status === "alert"
                      ? "bg-status-alert"
                      : sensor.status === "warning"
                      ? "bg-status-warning"
                      : sensor.status === "offline"
                      ? "bg-status-offline"
                      : "bg-status-normal"
                  }`}
                  title={`${sensor.name}: ${sensor.status}`}
                />
              ))}
            </div>
            
            <Button variant="ghost" size="sm" className="text-xs h-7 px-2">
              Details
              <ChevronRight className="h-3 w-3 ml-1" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
