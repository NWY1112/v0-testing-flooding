"use client"

import { Location, FloodSensor } from "@/lib/sensor-data"
import { SensorCard } from "./sensor-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { MapPin } from "lucide-react"

interface SensorGridProps {
  locations: Location[]
  viewMode: "grid" | "list"
  filter: "all" | "alert" | "warning" | "normal"
  selectedLocation?: Location | null
}

export function SensorGrid({ locations, viewMode, filter, selectedLocation }: SensorGridProps) {
  const filterSensors = (sensors: FloodSensor[]) => {
    if (filter === "all") return sensors
    return sensors.filter((s) => s.status === filter)
  }

  const displayLocations = selectedLocation ? [selectedLocation] : locations

  return (
    <Tabs defaultValue={displayLocations[0]?.id} className="w-full">
      <TabsList className="w-full justify-start overflow-x-auto flex-nowrap h-auto p-1 mb-4">
        {displayLocations.map((location) => {
          const alertCount = location.sensors.filter((s) => s.status === "alert").length
          return (
            <TabsTrigger
              key={location.id}
              value={location.id}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              <MapPin className="h-4 w-4" />
              {location.name}
              {alertCount > 0 && (
                <Badge variant="destructive" className="h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {alertCount}
                </Badge>
              )}
            </TabsTrigger>
          )
        })}
      </TabsList>

      {displayLocations.map((location) => {
        const filteredSensors = filterSensors(location.sensors)

        return (
          <TabsContent key={location.id} value={location.id} className="mt-0">
            {filteredSensors.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No sensors match the current filter
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredSensors.map((sensor) => (
                  <SensorCard key={sensor.id} sensor={sensor} />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {filteredSensors.map((sensor) => (
                  <SensorCard key={sensor.id} sensor={sensor} compact />
                ))}
              </div>
            )}
          </TabsContent>
        )
      })}
    </Tabs>
  )
}
