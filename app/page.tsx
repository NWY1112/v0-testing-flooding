"use client"

import { useState, useCallback } from "react"
import type { Location, Alert } from "@/lib/sensor-data"
import { useVikiSensors } from "@/hooks/use-viki-sensors"
import { VikiSDKProvider } from "@/components/viki-sdk-provider"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { StatusSummary } from "@/components/dashboard/status-summary"
import { AlertPanel } from "@/components/dashboard/alert-panel"
import { MapView } from "@/components/dashboard/map-view"
import { SystemHealth } from "@/components/dashboard/system-health"
import { LocationCard } from "@/components/dashboard/location-card"
import { SensorGrid } from "@/components/dashboard/sensor-grid"
import { SDKStatus } from "@/components/dashboard/sdk-status"

function DashboardContent() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [filter, setFilter] = useState<"all" | "alert" | "warning" | "normal">("all")
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())

  // Use Viki IoT Cloud SDK for real data
  const {
    locations,
    alerts: rawAlerts,
    isLoading,
    isValidating,
    refresh,
    isConfigured,
    config,
  } = useVikiSensors({
    refreshInterval: 30000, // 30 seconds
    useMockData: false, // Will fallback to mock if not configured
  })

  // Local state for alert acknowledgment
  const [acknowledgedAlerts, setAcknowledgedAlerts] = useState<Set<string>>(new Set())

  const alerts: Alert[] = rawAlerts.map((alert) => ({
    ...alert,
    acknowledged: acknowledgedAlerts.has(alert.id) || alert.acknowledged,
  }))

  const handleRefresh = useCallback(() => {
    refresh()
    setLastRefresh(new Date())
  }, [refresh])

  const handleDismissAlert = (alertId: string) => {
    setAcknowledgedAlerts((prev) => new Set([...prev, alertId]))
  }

  const handleViewAlert = (alert: Alert) => {
    const location = locations.find((loc) =>
      loc.sensors.some((s) => s.id === alert.sensorId)
    )
    if (location) {
      setSelectedLocation(location)
    }
  }

  const activeAlerts = alerts.filter((a) => !a.acknowledged)

  const totalSensors = locations.reduce((sum, loc) => sum + loc.sensors.length, 0)

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        lastRefresh={lastRefresh}
        alertCount={activeAlerts.length}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onRefresh={handleRefresh}
        filter={filter}
        onFilterChange={setFilter}
      >
        <SDKStatus
          isConfigured={isConfigured}
          config={config}
          isLoading={isLoading || isValidating}
          lastRefresh={lastRefresh}
          onRefresh={handleRefresh}
        />
      </DashboardHeader>

      <main className="container mx-auto px-4 py-6">
        {/* Status Summary Cards */}
        <section className="mb-6">
          <StatusSummary locations={locations} alerts={alerts} />
        </section>

        {/* Main Dashboard Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left Column - Map and Location Cards */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* Map View */}
            <MapView
              locations={locations}
              selectedLocation={selectedLocation}
              onSelectLocation={setSelectedLocation}
            />

            {/* Location Cards */}
            <div>
              <h2 className="text-lg font-semibold mb-4 text-foreground">
                Monitoring Locations
              </h2>
              <div className="flex flex-col gap-3">
                {locations.map((location) => (
                  <LocationCard
                    key={location.id}
                    location={location}
                    onSelect={setSelectedLocation}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Alerts and System Health */}
          <div className="flex flex-col gap-6">
            <AlertPanel
              alerts={alerts}
              onViewAlert={handleViewAlert}
              onDismissAlert={handleDismissAlert}
            />
            <SystemHealth locations={locations} />
          </div>
        </section>

        {/* Sensor Grid Section */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              {selectedLocation
                ? `Sensors - ${selectedLocation.name}`
                : "All Sensors"}
            </h2>
            {selectedLocation && (
              <button
                type="button"
                onClick={() => setSelectedLocation(null)}
                className="text-sm text-primary hover:underline"
              >
                View all locations
              </button>
            )}
          </div>
          <SensorGrid
            locations={locations}
            viewMode={viewMode}
            filter={filter}
            selectedLocation={selectedLocation}
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card py-6 mt-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-2 text-sm text-muted-foreground">
            <p>
              Flood Monitoring System - {locations.length} Locations - {totalSensors} Sensors
            </p>
            <p>
              {isConfigured
                ? "Connected to Viki IoT Cloud"
                : "Demo Mode - Click settings to connect"}{" "}
              - Auto-refresh: 30s
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function FloodMonitoringDashboard() {
  return (
    <VikiSDKProvider skipSDKScript>
      <DashboardContent />
    </VikiSDKProvider>
  )
}
