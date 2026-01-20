import type {
  VikiSDKConfig,
  VikiSensorListItem,
  VikiNodeStructureItem,
  VikiLocationInfo,
} from "./viki-sdk"

export class VikiAPIClient {
  private config: VikiSDKConfig

  constructor(config: VikiSDKConfig) {
    this.config = config
  }

  private async fetch<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`
    
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      "x-app-id": this.config.appId,
      Authorization: `Bearer ${this.config.accessToken}`,
      ...options.headers,
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    
    // API returns { success: boolean, data: T } or direct data
    if (data && typeof data === "object" && "success" in data && "data" in data) {
      return data.data as T
    }
    
    return data as T
  }

  /**
   * Get list of all sensors with their geo information
   * Endpoint: GET /sensor-view/sensor/{appId}
   */
  async getSensorList(): Promise<VikiSensorListItem[]> {
    return this.fetch<VikiSensorListItem[]>(
      `/sensor-view/sensor/${this.config.appId}`
    )
  }

  /**
   * Get detailed information about a specific sensor
   * Endpoint: GET /node-structure-item/getItem/{appId}/{itemName}
   */
  async getNodeStructureItem(itemName: string): Promise<VikiNodeStructureItem> {
    return this.fetch<VikiNodeStructureItem>(
      `/node-structure-item/getItem/${this.config.appId}/${itemName}`
    )
  }

  /**
   * Get location information for a specific sensor
   * Endpoint: POST /node-structure-item/getSensorLocationInfo
   */
  async getSensorLocationInfo(itemName: string): Promise<VikiLocationInfo> {
    return this.fetch<VikiLocationInfo>(
      `/node-structure-item/getSensorLocationInfo`,
      {
        method: "POST",
        body: JSON.stringify({
          appId: this.config.appId,
          itemName,
        }),
      }
    )
  }
}

// Singleton instance
let apiClient: VikiAPIClient | null = null

export function initializeAPIClient(config: VikiSDKConfig): VikiAPIClient {
  apiClient = new VikiAPIClient(config)
  return apiClient
}

export function getAPIClient(): VikiAPIClient | null {
  return apiClient
}
