export interface VikiSDKConfig {
  appId: string
  accessToken: string
  baseUrl: string
}

// ============================================
// Sensor API Response Types
// ============================================

export interface VikiSensorListItem {
  itemName: string
  itemDisplayName: string
  position: string
  connection: boolean
  lastValidDate: string
  eventSeverity: number // 0=Normal, 1=Low, 2=Medium, 3=High, 4=Critical
  geoInfo?: {
    site?: {
      name: string
      address: string
      geoCoordinates: [number, number] // [longitude, latitude]
    }
  }
}

export interface VikiFieldPreference {
  io: "input" | "output"
  signal: "analog" | "digital"
  displayName: string
  unit?: string
  decimalPlace?: string
  rangeEnabled?: boolean
  rangeSettings?: {
    ranges: VikiRange[]
  }
}

export interface VikiRange {
  name: string
  color: "green" | "yellow" | "orange" | "purple" | "red"
  endNum?: number // For analog signals
  value?: 0 | 1 // For digital signals
  notificationSetting?: object
  webhookSetting?: object
}

export interface VikiFieldStatus {
  status: string
  severity: number
  eventSeverity?: number
}

export interface VikiNodeStructureItem {
  itemName: string
  itemDisplayName: string
  itemDescription?: string
  uuid: string
  position: string
  input: {
    [fieldName: string]: {
      preference: VikiFieldPreference
    }
  }
  outputSimple: {
    [fieldName: string]: number | string | boolean
  }
  status: {
    severity: number
    noOfEvents?: number
    eventSeverity?: number
    fieldStatus: {
      [fieldName: string]: VikiFieldStatus
    }
  }
  enable: boolean
  connection: boolean
  lastReceiveDate?: string
  lastValidDate?: string
  lastProcessDate?: string
  lastHistoryDate?: string
  changedAt?: string
}

export interface VikiLocationInfo {
  item: {
    itemName: string
    itemDisplayName: string
    position: string
    itemType: string
  }
  site?: {
    itemName: string
    itemDisplayName: string
    position: string
    name: string
    address: string
    geoCoordinates: [number, number]
    displayColor?: string
    image?: string
  }
  floorPlan?: {
    itemName: string
    itemDisplayName: string
    position: string
    origin?: {
      image?: string
      dimension?: { widthInMeter: number; heightInMeter: number }
      geoCoordinates?: [number, number]
    }
  }
  point?: {
    itemName: string
    itemDisplayName: string
    position: string
    relativePosition?: { xInMeter: number; yInMeter: number }
    geoCoordinates?: [number, number]
    icon?: string
  }
  hierarchy?: Array<{
    level: string
    itemName: string
    data: object
  }>
}

// ============================================
// Severity Mapping
// ============================================

export const SEVERITY_COLORS: Record<number, string> = {
  0: "green", // Normal
  1: "yellow", // Low warning
  2: "orange", // Medium alert
  3: "purple", // High alert
  4: "red", // Critical
}

export const COLOR_TO_SEVERITY: Record<string, number> = {
  green: 0,
  yellow: 1,
  orange: 2,
  purple: 3,
  red: 4,
}

// ============================================
// SDK Interface (for type-safety with global SDK)
// ============================================

export interface VikiSDK {
  initialize: () => void
  getConfig: () => VikiSDKConfig
  getSensorList: () => Promise<VikiSensorListItem[]>
  getNodeStructureItem: (itemName: string) => Promise<VikiNodeStructureItem>
  getSensorLocationInfo: (itemName: string) => Promise<VikiLocationInfo>
  updateInputPreference: (
    appId: string,
    uuid: string,
    field: string,
    preference: VikiFieldPreference
  ) => Promise<object>
}

// Declare global SDK
declare global {
  interface Window {
    SDK?: VikiSDK
  }
}

// ============================================
// SDK Helper Functions
// ============================================

export function getSDK(): VikiSDK | null {
  if (typeof window !== "undefined" && window.SDK) {
    return window.SDK
  }
  return null
}

export function isSDKAvailable(): boolean {
  return typeof window !== "undefined" && !!window.SDK
}

export function parseHashParams(): VikiSDKConfig | null {
  if (typeof window === "undefined") return null

  const hash = window.location.hash.substring(1)
  if (!hash) return null

  const params = new URLSearchParams(hash)
  const appId = params.get("x-app-id")
  const accessToken = params.get("x-access-token")
  const baseUrl = params.get("x-api-base-url")

  if (!appId || !accessToken || !baseUrl) return null

  return {
    appId,
    accessToken,
    baseUrl: decodeURIComponent(baseUrl),
  }
}

// ============================================
// Status Conversion Utilities
// ============================================

export type AppSensorStatus = "normal" | "warning" | "alert" | "offline"

export function severityToStatus(severity: number, connection: boolean): AppSensorStatus {
  if (!connection) return "offline"
  if (severity >= 4) return "alert"
  if (severity >= 2) return "warning"
  return "normal"
}

export function colorToStatus(color: string): AppSensorStatus {
  const severity = COLOR_TO_SEVERITY[color] ?? 0
  if (severity >= 4) return "alert"
  if (severity >= 1) return "warning"
  return "normal"
}
