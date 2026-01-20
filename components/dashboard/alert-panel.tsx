"use client"

import { Alert } from "@/lib/sensor-data"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Bell, AlertTriangle, Battery, Wifi, WifiOff, Eye, Check } from "lucide-react"
import { formatTimeAgo } from "@/lib/sensor-data"

interface AlertPanelProps {
  alerts: Alert[]
  onViewAlert?: (alert: Alert) => void
  onDismissAlert?: (alertId: string) => void
}

export function AlertPanel({ alerts, onViewAlert, onDismissAlert }: AlertPanelProps) {
  const activeAlerts = alerts.filter((a) => !a.acknowledged)
  
  const getAlertIcon = (type: Alert["type"]) => {
    switch (type) {
      case "flood":
        return <AlertTriangle className="h-4 w-4" />
      case "low_battery":
        return <Battery className="h-4 w-4" />
      case "weak_signal":
        return <Wifi className="h-4 w-4" />
      case "offline":
        return <WifiOff className="h-4 w-4" />
    }
  }

  const getSeverityColor = (severity: Alert["severity"]) => {
    switch (severity) {
      case "high":
        return "bg-status-alert text-white"
      case "medium":
        return "bg-status-warning text-foreground"
      case "low":
        return "bg-status-offline text-white"
    }
  }

  const getSeverityLabel = (severity: Alert["severity"]) => {
    switch (severity) {
      case "high":
        return "HIGH"
      case "medium":
        return "WARN"
      case "low":
        return "INFO"
    }
  }

  return (
    <Card className="border-l-4 border-l-status-alert">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Active Alerts
          </span>
          <Badge variant="destructive" className="text-sm">
            {activeAlerts.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No active alerts
          </p>
        ) : (
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-lg border ${
                  alert.acknowledged ? "opacity-60 bg-muted/50" : "bg-card"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Badge className={`shrink-0 ${getSeverityColor(alert.severity)}`}>
                    {getSeverityLabel(alert.severity)}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      {getAlertIcon(alert.type)}
                      <span className="truncate">{alert.sensorName}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {alert.locationName}
                    </p>
                    <p className="text-sm mt-1">{alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatTimeAgo(alert.timestamp)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 mt-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs bg-transparent"
                    onClick={() => onViewAlert?.(alert)}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    View
                  </Button>
                  {!alert.acknowledged && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => onDismissAlert?.(alert.id)}
                    >
                      <Check className="h-3 w-3 mr-1" />
                      Dismiss
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
