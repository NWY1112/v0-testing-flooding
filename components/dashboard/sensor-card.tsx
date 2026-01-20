"use client"

import { FloodSensor, getSignalStrengthLevel, formatTimeAgo } from "@/lib/sensor-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Droplets, Battery, Signal, Clock } from "lucide-react"

interface SensorCardProps {
  sensor: FloodSensor
  compact?: boolean
}

export function SensorCard({ sensor, compact = false }: SensorCardProps) {
  const signalLevel = getSignalStrengthLevel(sensor.signalStrength.rsrp)

  const getStatusColor = () => {
    switch (sensor.status) {
      case "alert":
        return "bg-status-alert"
      case "warning":
        return "bg-status-warning"
      case "offline":
        return "bg-status-offline"
      default:
        return "bg-status-normal"
    }
  }

  const getStatusTextColor = () => {
    switch (sensor.status) {
      case "alert":
        return "text-status-alert"
      case "warning":
        return "text-status-warning"
      case "offline":
        return "text-status-offline"
      default:
        return "text-status-normal"
    }
  }

  const getStatusBadgeVariant = () => {
    switch (sensor.status) {
      case "alert":
        return "destructive"
      case "warning":
        return "default"
      case "offline":
        return "secondary"
      default:
        return "default"
    }
  }

  const SignalBars = () => (
    <div className="flex items-end gap-0.5 h-4">
      {[1, 2, 3, 4, 5].map((level) => (
        <div
          key={level}
          className={`w-1 rounded-sm ${
            level <= signalLevel ? "bg-foreground" : "bg-muted"
          }`}
          style={{ height: `${level * 3 + 2}px` }}
        />
      ))}
    </div>
  )

  if (compact) {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
              <div>
                <p className="font-medium text-sm">{sensor.name}</p>
                <p className="text-xs text-muted-foreground">{sensor.locationName}</p>
              </div>
            </div>
            <Badge
              variant={getStatusBadgeVariant()}
              className={sensor.status === "normal" ? "bg-status-normal text-white" : ""}
            >
              {sensor.floodDetected ? "FLOOD" : sensor.status.toUpperCase()}
            </Badge>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Droplets className={`h-5 w-5 ${getStatusTextColor()}`} />
            <CardTitle className="text-base">{sensor.name}</CardTitle>
          </div>
          <Badge
            variant={getStatusBadgeVariant()}
            className={sensor.status === "normal" ? "bg-status-normal text-white" : ""}
          >
            {sensor.status === "offline" ? "OFFLINE" : sensor.status === "alert" ? "ALERT" : "NORMAL"}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{sensor.locationName}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Primary Metric - Flood State */}
        <div
          className={`p-4 rounded-lg ${
            sensor.floodDetected
              ? "bg-status-alert/10 border border-status-alert"
              : "bg-status-normal/10 border border-status-normal"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Flood Status</span>
            <span
              className={`text-2xl font-bold ${
                sensor.floodDetected ? "text-status-alert" : "text-status-normal"
              }`}
            >
              {sensor.floodDetected ? "DETECTED" : "NORMAL"}
            </span>
          </div>
        </div>

        {/* Secondary Metrics */}
        <div className="grid grid-cols-2 gap-4">
          {/* Battery */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Battery className="h-4 w-4" />
              <span>Battery</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{sensor.batteryVoltage}mV</span>
                <span className={sensor.lowBatteryWarning ? "text-status-warning" : ""}>
                  {sensor.batteryPercentage}%
                </span>
              </div>
              <Progress
                value={sensor.batteryPercentage}
                className={`h-2 ${sensor.lowBatteryWarning ? "[&>div]:bg-status-warning" : ""}`}
              />
            </div>
          </div>

          {/* Signal */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Signal className="h-4 w-4" />
              <span>Signal</span>
            </div>
            <div className="flex items-center justify-between">
              <SignalBars />
              <span
                className={`text-sm ${
                  sensor.signalStrength.rsrp < -100 ? "text-status-warning" : ""
                }`}
              >
                {sensor.signalStrength.rsrp} dBm
              </span>
            </div>
          </div>
        </div>

        {/* Last Update */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t">
          <Clock className="h-3 w-3" />
          <span>Last Update: {formatTimeAgo(sensor.lastUpdate)}</span>
        </div>
      </CardContent>
    </Card>
  )
}
