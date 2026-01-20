"use client"

import { Location, Alert } from "@/lib/sensor-data"
import { Card, CardContent } from "@/components/ui/card"
import { Droplets, AlertTriangle, CheckCircle, WifiOff } from "lucide-react"

interface StatusSummaryProps {
  locations: Location[]
  alerts: Alert[]
}

export function StatusSummary({ locations, alerts }: StatusSummaryProps) {
  const allSensors = locations.flatMap((l) => l.sensors)
  
  const stats = {
    total: allSensors.length,
    normal: allSensors.filter((s) => s.status === "normal").length,
    alert: allSensors.filter((s) => s.status === "alert").length,
    warning: allSensors.filter((s) => s.status === "warning").length,
    offline: allSensors.filter((s) => s.status === "offline").length,
    activeAlerts: alerts.filter((a) => !a.acknowledged).length,
  }

  const summaryCards = [
    {
      title: "Total Sensors",
      value: stats.total,
      icon: Droplets,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Normal",
      value: stats.normal,
      icon: CheckCircle,
      color: "text-status-normal",
      bgColor: "bg-status-normal/10",
    },
    {
      title: "Alerts",
      value: stats.alert,
      icon: AlertTriangle,
      color: "text-status-alert",
      bgColor: "bg-status-alert/10",
    },
    {
      title: "Offline",
      value: stats.offline,
      icon: WifiOff,
      color: "text-status-offline",
      bgColor: "bg-status-offline/10",
    },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {summaryCards.map((card) => (
        <Card key={card.title} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{card.value}</p>
                <p className="text-xs text-muted-foreground">{card.title}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
