"use client"

import { Location } from "@/lib/sensor-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Activity, Battery, Signal, Wifi, WifiOff } from "lucide-react"

interface SystemHealthProps {
  locations: Location[]
}

export function SystemHealth({ locations }: SystemHealthProps) {
  const allSensors = locations.flatMap((l) => l.sensors)
  const totalSensors = allSensors.length
  
  const onlineSensors = allSensors.filter((s) => s.status !== "offline").length
  const lowBatterySensors = allSensors.filter((s) => s.lowBatteryWarning).length
  const weakSignalSensors = allSensors.filter((s) => s.signalStrength.rsrp < -100).length
  
  const avgBattery = Math.round(
    allSensors.reduce((sum, s) => sum + s.batteryPercentage, 0) / totalSensors
  )
  
  const avgSignal = Math.round(
    allSensors.reduce((sum, s) => sum + s.signalStrength.rsrp, 0) / totalSensors
  )

  const onlinePercentage = Math.round((onlineSensors / totalSensors) * 100)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-5 w-5" />
          System Health
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Online Status */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-status-normal" />
              <span>Online Sensors</span>
            </div>
            <span className="font-medium">{onlineSensors}/{totalSensors}</span>
          </div>
          <Progress value={onlinePercentage} className="h-2 [&>div]:bg-status-normal" />
        </div>

        {/* Battery Health */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Battery className="h-4 w-4" />
              <span>Avg Battery</span>
            </div>
            <span className={`font-medium ${avgBattery < 30 ? "text-status-warning" : ""}`}>
              {avgBattery}%
            </span>
          </div>
          <Progress 
            value={avgBattery} 
            className={`h-2 ${avgBattery < 30 ? "[&>div]:bg-status-warning" : ""}`} 
          />
          {lowBatterySensors > 0 && (
            <p className="text-xs text-status-warning">
              {lowBatterySensors} sensor(s) with low battery
            </p>
          )}
        </div>

        {/* Signal Health */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Signal className="h-4 w-4" />
              <span>Avg Signal</span>
            </div>
            <span className={`font-medium ${avgSignal < -100 ? "text-status-warning" : ""}`}>
              {avgSignal} dBm
            </span>
          </div>
          {/* Convert dBm to percentage (-50 = 100%, -120 = 0%) */}
          <Progress 
            value={Math.max(0, Math.min(100, ((avgSignal + 120) / 70) * 100))} 
            className={`h-2 ${avgSignal < -100 ? "[&>div]:bg-status-warning" : ""}`}
          />
          {weakSignalSensors > 0 && (
            <p className="text-xs text-status-warning">
              {weakSignalSensors} sensor(s) with weak signal
            </p>
          )}
        </div>

        {/* Offline Devices */}
        {onlineSensors < totalSensors && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-status-offline/10 text-sm">
            <WifiOff className="h-4 w-4 text-status-offline" />
            <span>{totalSensors - onlineSensors} device(s) offline</span>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t">
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{locations.length}</p>
            <p className="text-xs text-muted-foreground">Locations</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-foreground">{totalSensors}</p>
            <p className="text-xs text-muted-foreground">Sensors</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-status-normal">{onlinePercentage}%</p>
            <p className="text-xs text-muted-foreground">Uptime</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
