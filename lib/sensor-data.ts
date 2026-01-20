export type SensorStatus = "normal" | "warning" | "alert" | "offline"

export interface FloodSensor {
  id: string
  name: string
  locationId: string
  locationName: string
  floodDetected: boolean
  batteryVoltage: number // mV
  batteryPercentage: number
  lowBatteryWarning: boolean
  signalStrength: {
    rsrp: number // dBm
    rsrq: number // dB
    rssi: number // dBm
  }
  lastUpdate: Date
  status: SensorStatus
}

export interface Location {
  id: string
  name: string
  address: string
  coordinates: { lat: number; lng: number }
  sensors: FloodSensor[]
}

export interface Alert {
  id: string
  sensorId: string
  sensorName: string
  locationName: string
  type: "flood" | "low_battery" | "weak_signal" | "offline"
  severity: "high" | "medium" | "low"
  message: string
  timestamp: Date
  acknowledged: boolean
}

// Utility functions
export function getSensorStatus(sensor: FloodSensor): SensorStatus {
  if (sensor.floodDetected) return "alert"
  if (sensor.lowBatteryWarning || sensor.signalStrength.rsrp < -100) return "warning"
  const timeSinceUpdate = Date.now() - sensor.lastUpdate.getTime()
  if (timeSinceUpdate > 15 * 60 * 1000) return "offline" // 15 minutes
  return "normal"
}

export function getSignalStrengthLevel(rsrp: number): number {
  if (rsrp >= -80) return 5
  if (rsrp >= -90) return 4
  if (rsrp >= -100) return 3
  if (rsrp >= -110) return 2
  return 1
}

export function getBatteryPercentage(voltage: number): number {
  // Assuming 3600mV is 100% and 2800mV is 0%
  const percentage = ((voltage - 2800) / (3600 - 2800)) * 100
  return Math.max(0, Math.min(100, Math.round(percentage)))
}

export function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return "Just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`
  return `${Math.floor(seconds / 86400)} days ago`
}

// Generate mock data for 3 locations with 5 sensors each
export function generateMockData(): { locations: Location[]; alerts: Alert[] } {
  const locationData = [
    { id: "loc-1", name: "Taipei Main Station", address: "台北市中正區北平西路3號", lat: 25.0478, lng: 121.5170 },
    { id: "loc-2", name: "Xinyi District Underground", address: "台北市信義區松壽路12號", lat: 25.0339, lng: 121.5678 },
    { id: "loc-3", name: "Banqiao Station", address: "新北市板橋區縣民大道二段7號", lat: 25.0145, lng: 121.4633 },
  ]

  const sensorNames = [
    ["Basement Level B1", "Basement Level B2", "Pump Room A", "Drainage Channel 1", "Emergency Exit"],
    ["Parking Lot P1", "Storage Area", "Mechanical Room", "Utility Tunnel", "Service Corridor"],
    ["Platform Level", "Ticket Hall", "Ventilation Shaft", "Cable Room", "Access Tunnel"],
  ]

  const now = new Date()
  const locations: Location[] = []
  const alerts: Alert[] = []

  locationData.forEach((loc, locIndex) => {
    const sensors: FloodSensor[] = []

    sensorNames[locIndex].forEach((sensorName, sensorIndex) => {
      const isFlooding = locIndex === 1 && sensorIndex === 2 // One sensor with flooding
      const isLowBattery = locIndex === 0 && sensorIndex === 4
      const isWeakSignal = locIndex === 2 && sensorIndex === 3
      const isOffline = locIndex === 2 && sensorIndex === 4

      const batteryVoltage = isLowBattery ? 2950 : 3200 + Math.floor(Math.random() * 400)
      const rsrp = isWeakSignal ? -108 : -70 - Math.floor(Math.random() * 25)
      
      const sensor: FloodSensor = {
        id: `sensor-${locIndex + 1}-${sensorIndex + 1}`,
        name: sensorName,
        locationId: loc.id,
        locationName: loc.name,
        floodDetected: isFlooding,
        batteryVoltage,
        batteryPercentage: getBatteryPercentage(batteryVoltage),
        lowBatteryWarning: isLowBattery,
        signalStrength: {
          rsrp,
          rsrq: -10 - Math.floor(Math.random() * 5),
          rssi: rsrp + 10,
        },
        lastUpdate: isOffline 
          ? new Date(now.getTime() - 30 * 60 * 1000) 
          : new Date(now.getTime() - Math.floor(Math.random() * 5 * 60 * 1000)),
        status: "normal",
      }
      sensor.status = getSensorStatus(sensor)
      sensors.push(sensor)

      // Generate alerts
      if (isFlooding) {
        alerts.push({
          id: `alert-flood-${sensor.id}`,
          sensorId: sensor.id,
          sensorName: sensor.name,
          locationName: loc.name,
          type: "flood",
          severity: "high",
          message: "Water leakage detected!",
          timestamp: new Date(now.getTime() - 3 * 60 * 1000),
          acknowledged: false,
        })
      }
      if (isLowBattery) {
        alerts.push({
          id: `alert-battery-${sensor.id}`,
          sensorId: sensor.id,
          sensorName: sensor.name,
          locationName: loc.name,
          type: "low_battery",
          severity: "medium",
          message: `Battery low: ${batteryVoltage}mV`,
          timestamp: new Date(now.getTime() - 45 * 60 * 1000),
          acknowledged: false,
        })
      }
      if (isWeakSignal) {
        alerts.push({
          id: `alert-signal-${sensor.id}`,
          sensorId: sensor.id,
          sensorName: sensor.name,
          locationName: loc.name,
          type: "weak_signal",
          severity: "low",
          message: `Weak signal: ${rsrp} dBm`,
          timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000),
          acknowledged: true,
        })
      }
      if (isOffline) {
        alerts.push({
          id: `alert-offline-${sensor.id}`,
          sensorId: sensor.id,
          sensorName: sensor.name,
          locationName: loc.name,
          type: "offline",
          severity: "medium",
          message: "Connection lost - no update for 30 minutes",
          timestamp: new Date(now.getTime() - 25 * 60 * 1000),
          acknowledged: false,
        })
      }
    })

    locations.push({
      ...loc,
      coordinates: { lat: loc.lat, lng: loc.lng },
      sensors,
    })
  })

  // Sort alerts by timestamp (newest first)
  alerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

  return { locations, alerts }
}
