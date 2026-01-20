"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import Script from "next/script"
import type { VikiSDKConfig, VikiSDK } from "@/lib/viki-sdk"
import { parseHashParams } from "@/lib/viki-sdk"

interface VikiSDKContextValue {
  sdk: VikiSDK | null
  config: VikiSDKConfig | null
  isLoaded: boolean
  isConfigured: boolean
  error: Error | null
}

const VikiSDKContext = createContext<VikiSDKContextValue>({
  sdk: null,
  config: null,
  isLoaded: false,
  isConfigured: false,
  error: null,
})

export function useVikiSDK() {
  return useContext(VikiSDKContext)
}

interface VikiSDKProviderProps {
  children: ReactNode
  /** Optional: Skip loading SDK script if using REST API directly */
  skipSDKScript?: boolean
}

export function VikiSDKProvider({ children, skipSDKScript = false }: VikiSDKProviderProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [config, setConfig] = useState<VikiSDKConfig | null>(null)

  // Parse config from URL hash
  useEffect(() => {
    const hashConfig = parseHashParams()
    if (hashConfig) {
      setConfig(hashConfig)
    }

    const handleHashChange = () => {
      const newConfig = parseHashParams()
      setConfig(newConfig)
    }

    window.addEventListener("hashchange", handleHashChange)
    return () => window.removeEventListener("hashchange", handleHashChange)
  }, [])

  // Initialize SDK when loaded
  useEffect(() => {
    if (isLoaded && window.SDK && config) {
      try {
        window.SDK.initialize()
      } catch (err) {
        console.error("[v0] SDK initialization error:", err)
        setError(err instanceof Error ? err : new Error("SDK initialization failed"))
      }
    }
  }, [isLoaded, config])

  const handleScriptLoad = () => {
    setIsLoaded(true)
  }

  const handleScriptError = () => {
    setError(new Error("Failed to load Viki IoT Cloud SDK"))
  }

  const value: VikiSDKContextValue = {
    sdk: isLoaded && typeof window !== "undefined" ? window.SDK || null : null,
    config,
    isLoaded: skipSDKScript || isLoaded,
    isConfigured: !!config,
    error,
  }

  return (
    <VikiSDKContext.Provider value={value}>
      {!skipSDKScript && (
        <Script
          src="https://iotcloud.vikisys.com/dashboard/assets/sdk/sdk.js"
          onLoad={handleScriptLoad}
          onError={handleScriptError}
          strategy="afterInteractive"
        />
      )}
      {children}
    </VikiSDKContext.Provider>
  )
}
