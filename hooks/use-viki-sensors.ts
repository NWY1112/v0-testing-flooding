"use client"

import { useState, useEffect, useCallback } from "react"
import useSWR from "swr"
import type {
  VikiSDKConfig,
  VikiSensorListItem,
  VikiNodeStructureItem,
} from "@/lib/viki-sdk"
import {
  parseHashParams,
  severityToStatus,
  type AppSensorStatus,
} from "@/lib/viki-sdk"
import { VikiAPIClient } from "@/lib/viki-api"
import type { Location, FloodSensor, Alert } from "@/lib/sensor-data"
import { generateMockData } from "@/lib/sensor-data"

// ============================================
// Configuration Hook
// ============================================

export function useVikiConfig() {
  const [config, setConfig] = useState<VikiSDKConfig | null>(null)
  const [isConfigured, setIsConfigured] = useState(false)

  useEffect(() => {
    const hashConfig = parseHashParams()
    if (hashConfig) {
      setConfig(hashConfig)
      setIsConfigured(true)
    } else {
      setIsConfigured(false)
    }

    // Listen for hash changes
    const handleHashChange = () => {
      const newConfig = parseHashParams()
      if (newConfig) {
        setConfig(newConfig)
        setIsConfigured(true)
      }
    }

    window.addEventListener("hashchange", handleHashChange)
    return () => window.removeEventListener("hashchange", handleHashChange)
  }, [])

  return { config, isConfigured }
}

// ============================================
// Data Transformation
// ============================================

interface GroupedSensorData {
  locations: Location[]
  alerts: Alert[]
}

function transformVikiDataToAppData(
  sensorList: VikiSensorListItem[],
  sensorDetails: Map<string, VikiNodeStructureItem>
): GroupedSensorData {
  // Group sensors by site
  const siteMap = new Map<
    string,
    {
      site: NonNullable<VikiSensorListItem["geoInfo"]>["site"]
      sensors: VikiSensorListItem[]
    }
  >()

  // First pass: identify sites (parent nodes with geoInfo)
  for (const sensor of sensorList) {
    if (sensor.geoInfo?.site) {
      const siteName = sensor.geoInfo.site.name
      if (!siteMap.has(siteName)) {
        siteMap.set(siteName, {
          site: sensor.geoInfo.site,
          sensors: [],
        })
      }
    }
  }

  // Second pass: assign sensors to sites based on position hierarchy
  for (const sensor of sensorList) {
    // Find parent site by position prefix
    const positionParts = sensor.position.split(".")
    if (positionParts.length >= 2) {
      // This is a child sensor, find its parent site
      for (const [siteName, siteData] of siteMap.entries()) {
        // Check if any sensor in this site has a matching parent position
        const parentPosition = positionParts.slice(0, -1).join(".")
        const siteHasParent = sensorList.some(
          (s) =>
            s.position === parentPosition && s.geoInfo?.site?.name === siteName
        )
        if (siteHasParent || sensor.geoInfo?.site?.name === siteName) {
          siteData.sensors.push(sensor)
          break
        }
      }
    } else if (sensor.geoInfo?.site) {
      // This is a site-level sensor
      const siteName = sensor.geoInfo.site.name
      const siteData = siteMap.get(siteName)
      if (siteData && !siteData.sensors.includes(sensor)) {
        siteData.sensors.push(sensor)
      }
    }
  }

  // If no proper grouping, create default grouping
  if (siteMap.size === 0 && sensorList.length > 0) {
    siteMap.set("Default Location", {
      site: {
        name: "Default Location",
        address: "Unknown Address",
        geoCoordinates: [121.5654, 25.033], // Default: Taipei
      },
      sensors: sensorList,
    })
  }

  const locations: Location[] = []
  const alerts: Alert[] = []
  let locationIndex = 0

  for (const [siteName, siteData] of siteMap.entries()) {
    const sensors: FloodSensor[] = []

    for (const sensorItem of siteData.sensors) {
      const detail = sensorDetails.get(sensorItem.itemName)
      const output = detail?.outputSimple || {}
      const fieldStatus = detail?.status?.fieldStatus || {}

      // Extract sensor readings
      const floodValue = output.flood ?? output.water ?? output.leakage ?? 0
      const floodDetected = floodValue === 1 || floodValue === true
      
      const batteryValue = Number(output.battery ?? output.batteryVoltage ?? 100)
      const batteryVoltage = batteryValue < 100 ? batteryValue * 36 : batteryValue // Convert % to mV approximation
      const batteryPercentage = batteryValue <= 100 ? batteryValue : Math.round((batteryValue - 2800) / 8)

      const rsrp = Number(output.rsrp ?? output.signalStrength ?? -85)
      const rsrq = Number(output.rsrq ?? -12)
      const rssi = Number(output.rssi ?? rsrp + 10)

      const status: AppSensorStatus = severityToStatus(
        sensorItem.eventSeverity,
        sensorItem.connection
      )

      const sensor: FloodSensor = {
        id: sensorItem.itemName,
        name: sensorItem.itemDisplayName || sensorItem.itemName,
        locationId: `loc-${locationIndex}`,
        locationName: siteName,
        floodDetected,
        batteryVoltage,
        batteryPercentage,
        lowBatteryWarning: batteryPercentage < 20,
        signalStrength: { rsrp, rsrq, rssi },
        lastUpdate: sensorItem.lastValidDate
          ? new Date(sensorItem.lastValidDate)
          : new Date(),
        status,
      }
      sensors.push(sensor)

      // Generate alerts based on status
      if (floodDetected) {
        alerts.push({
          id: `alert-flood-${sensor.id}`,
          sensorId: sensor.id,
          sensorName: sensor.name,
          locationName: siteName,
          type: "flood",
          severity: "high",
          message: "Water leakage detected!",
          timestamp: sensor.lastUpdate,
          acknowledged: false,
        })
      }
      if (sensor.lowBatteryWarning) {
        alerts.push({
          id: `alert-battery-${sensor.id}`,
          sensorId: sensor.id,
          sensorName: sensor.name,
          locationName: siteName,
          type: "low_battery",
          severity: "medium",
          message: `Battery low: ${sensor.batteryPercentage}%`,
          timestamp: sensor.lastUpdate,
          acknowledged: false,
        })
      }
      if (!sensorItem.connection) {
        alerts.push({
          id: `alert-offline-${sensor.id}`,
          sensorId: sensor.id,
          sensorName: sensor.name,
          locationName: siteName,
          type: "offline",
          severity: "medium",
          message: "Connection lost",
          timestamp: sensor.lastUpdate,
          acknowledged: false,
        })
      }
      if (sensorItem.eventSeverity >= 2 && !floodDetected) {
        // Check individual field statuses
        for (const [fieldName, fieldStat] of Object.entries(fieldStatus)) {
          if (fieldStat.severity >= 2) {
            alerts.push({
              id: `alert-${fieldName}-${sensor.id}`,
              sensorId: sensor.id,
              sensorName: sensor.name,
              locationName: siteName,
              type: "weak_signal",
              severity: fieldStat.severity >= 4 ? "high" : "medium",
              message: `${fieldName}: ${fieldStat.status}`,
              timestamp: sensor.lastUpdate,
              acknowledged: false,
            })
          }
        }
      }
    }

    if (sensors.length > 0) {
      locations.push({
        id: `loc-${locationIndex}`,
        name: siteName,
        address: siteData.site?.address || "Unknown",
        coordinates: {
          lat: siteData.site?.geoCoordinates[1] || 25.033,
          lng: siteData.site?.geoCoordinates[0] || 121.5654,
        },
        sensors,
      })
      locationIndex++
    }
  }

  // Sort alerts by timestamp (newest first)
  alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

  return { locations, alerts }
}

// ============================================
// Main Sensors Hook
// ============================================

interface UseVikiSensorsOptions {
  refreshInterval?: number // in milliseconds
  useMockData?: boolean
}

export function useVikiSensors(options: UseVikiSensorsOptions = {}) {
  const { refreshInterval = 30000, useMockData = false } = options
  const { config, isConfigured } = useVikiConfig()

  // Fetcher function for SWR
  const fetcher = useCallback(async (): Promise<GroupedSensorData> => {
    // Use mock data if not configured or explicitly requested
    if (!isConfigured || !config || useMockData) {
      return generateMockData()
    }

    const client = new VikiAPIClient(config)

    try {
      // Fetch sensor list
      const sensorList = await client.getSensorList()

      // Fetch detailed info for each sensor
      const sensorDetails = new Map<string, VikiNodeStructureItem>()
      
      // Fetch details in parallel (limit concurrency)
      const batchSize = 5
      for (let i = 0; i < sensorList.length; i += batchSize) {
        const batch = sensorList.slice(i, i + batchSize)
        const results = await Promise.allSettled(
          batch.map((s) => client.getNodeStructureItem(s.itemName))
        )
        results.forEach((result, index) => {
          if (result.status === "fulfilled") {
            sensorDetails.set(batch[index].itemName, result.value)
          }
        })
      }

      return transformVikiDataToAppData(sensorList, sensorDetails)
    } catch (error) {
      console.error("[v0] Error fetching Viki sensor data:", error)
      // Fallback to mock data on error
      return generateMockData()
    }
  }, [config, isConfigured, useMockData])

  const {
    data,
    error,
    isLoading,
    isValidating,
    mutate,
  } = useSWR<GroupedSensorData>(
    isConfigured && config ? ["viki-sensors", config.appId] : "viki-sensors-mock",
    fetcher,
    {
      refreshInterval,
      revalidateOnFocus: true,
      dedupingInterval: 5000,
      fallbackData: generateMockData(),
    }
  )

  const refresh = useCallback(() => {
    mutate()
  }, [mutate])

  return {
    locations: data?.locations || [],
    alerts: data?.alerts || [],
    isLoading,
    isValidating,
    error,
    refresh,
    isConfigured,
    config,
  }
}

// ============================================
// Single Sensor Hook
// ============================================

export function useVikiSensor(itemName: string | null) {
  const { config, isConfigured } = useVikiConfig()

  const fetcher = useCallback(async (): Promise<VikiNodeStructureItem | null> => {
    if (!itemName || !isConfigured || !config) return null

    const client = new VikiAPIClient(config)
    return client.getNodeStructureItem(itemName)
  }, [itemName, config, isConfigured])

  const { data, error, isLoading, mutate } = useSWR<VikiNodeStructureItem | null>(
    itemName && isConfigured && config
      ? ["viki-sensor", config.appId, itemName]
      : null,
    fetcher,
    {
      refreshInterval: 10000, // More frequent updates for single sensor
      revalidateOnFocus: true,
    }
  )

  return {
    sensor: data,
    isLoading,
    error,
    refresh: () => mutate(),
  }
}
