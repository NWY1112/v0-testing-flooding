"use client"

import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Droplets, Bell, Filter, LayoutGrid, List } from "lucide-react"

interface DashboardHeaderProps {
  lastRefresh: Date
  alertCount: number
  viewMode: "grid" | "list"
  onViewModeChange: (mode: "grid" | "list") => void
  filter: "all" | "alert" | "warning" | "normal"
  onFilterChange: (filter: "all" | "alert" | "warning" | "normal") => void
  children?: ReactNode
}

export function DashboardHeader({
  lastRefresh,
  alertCount,
  viewMode,
  onViewModeChange,
  filter,
  onFilterChange,
  children,
}: DashboardHeaderProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  const filterOptions = [
    { value: "all", label: "All Sensors" },
    { value: "alert", label: "Alerts Only" },
    { value: "warning", label: "Warnings" },
    { value: "normal", label: "Normal" },
  ] as const

  return (
    <header className="bg-card border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Logo and Title */}
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary rounded-lg">
              <Droplets className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Flood Monitoring System</h1>
              <p className="text-sm text-muted-foreground">
                Real-time IoT Dashboard • Last updated: {formatTime(lastRefresh)}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Filter Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <Filter className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {filterOptions.find((f) => f.value === filter)?.label}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {filterOptions.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => onFilterChange(option.value)}
                    className={filter === option.value ? "bg-accent" : ""}
                  >
                    {option.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* View Mode Toggle */}
            <div className="flex items-center rounded-lg border p-1">
              <Button
                variant={viewMode === "grid" ? "secondary" : "ghost"}
                size="sm"
                className="h-7 w-7 p-0"
                onClick={() => onViewModeChange("grid")}
              >
                <LayoutGrid className="h-4 w-4" />
                <span className="sr-only">Grid view</span>
              </Button>
              <Button
                variant={viewMode === "list" ? "secondary" : "ghost"}
                size="sm"
                className="h-7 w-7 p-0"
                onClick={() => onViewModeChange("list")}
              >
                <List className="h-4 w-4" />
                <span className="sr-only">List view</span>
              </Button>
            </div>

            {/* Alerts Badge */}
            <Button variant="outline" size="sm" className="gap-2 relative bg-transparent">
              <Bell className="h-4 w-4" />
              {alertCount > 0 && (
                <Badge
                  variant="destructive"
                  className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
                >
                  {alertCount}
                </Badge>
              )}
            </Button>

            {/* SDK Status and Settings (passed as children) */}
            {children}
          </div>
        </div>
      </div>
    </header>
  )
}
