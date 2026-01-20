"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Cloud,
  CloudOff,
  Settings,
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react"
import type { VikiSDKConfig } from "@/lib/viki-sdk"

interface SDKStatusProps {
  isConfigured: boolean
  config: VikiSDKConfig | null
  isLoading: boolean
  lastRefresh: Date
  onRefresh: () => void
}

export function SDKStatus({
  isConfigured,
  config,
  isLoading,
  lastRefresh,
  onRefresh,
}: SDKStatusProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    appId: "",
    accessToken: "",
    baseUrl: "https://iotcloud.vikisys.com/api",
  })

  const handleConnect = () => {
    const { appId, accessToken, baseUrl } = formData
    if (!appId || !accessToken || !baseUrl) return

    // Build hash parameters
    const hash = `#x-app-id=${encodeURIComponent(appId)}&x-access-token=${encodeURIComponent(accessToken)}&x-api-base-url=${encodeURIComponent(baseUrl)}`
    window.location.hash = hash
    setIsDialogOpen(false)
  }

  const handleDisconnect = () => {
    window.location.hash = ""
    window.location.reload()
  }

  return (
    <div className="flex items-center gap-3">
      {/* Connection Status Badge */}
      <div className="flex items-center gap-2">
        {isConfigured ? (
          <Badge variant="outline" className="gap-1.5 text-status-normal border-status-normal/30 bg-status-normal/10">
            <Cloud className="h-3 w-3" />
            <span className="hidden sm:inline">Connected</span>
          </Badge>
        ) : (
          <Badge variant="outline" className="gap-1.5 text-muted-foreground">
            <CloudOff className="h-3 w-3" />
            <span className="hidden sm:inline">Demo Mode</span>
          </Badge>
        )}
      </div>

      {/* Refresh Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onRefresh}
        disabled={isLoading}
        className="h-8 w-8"
      >
        <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
      </Button>

      {/* Settings Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Settings className="h-4 w-4" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Viki IoT Cloud Connection</DialogTitle>
            <DialogDescription>
              Connect to your Viki IoT Cloud account to view real sensor data.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Current Status */}
            <Card className={isConfigured ? "border-status-normal/30 bg-status-normal/5" : ""}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  {isConfigured ? (
                    <>
                      <CheckCircle className="h-5 w-5 text-status-normal" />
                      <div className="flex-1">
                        <p className="font-medium text-foreground">Connected</p>
                        <p className="text-sm text-muted-foreground">
                          App ID: {config?.appId}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDisconnect}
                      >
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="font-medium text-foreground">Not Connected</p>
                        <p className="text-sm text-muted-foreground">
                          Using simulated demo data
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Connection Form */}
            {!isConfigured && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="appId">Application ID</Label>
                  <Input
                    id="appId"
                    placeholder="default_application"
                    value={formData.appId}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, appId: e.target.value }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accessToken">Access Token</Label>
                  <Input
                    id="accessToken"
                    type="password"
                    placeholder="Your JWT token"
                    value={formData.accessToken}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        accessToken: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="baseUrl">API Base URL</Label>
                  <Input
                    id="baseUrl"
                    placeholder="https://iotcloud.vikisys.com/api"
                    value={formData.baseUrl}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, baseUrl: e.target.value }))
                    }
                  />
                </div>

                <Button
                  className="w-full"
                  onClick={handleConnect}
                  disabled={!formData.appId || !formData.accessToken}
                >
                  <Cloud className="h-4 w-4 mr-2" />
                  Connect
                </Button>
              </div>
            )}

            {/* Last Refresh Info */}
            <p className="text-xs text-muted-foreground text-center">
              Last updated: {lastRefresh.toLocaleTimeString()}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
