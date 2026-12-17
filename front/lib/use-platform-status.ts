"use client"

import { useEffect, useState } from "react"
import { API_BASE } from "@/lib/api"
import { PLATFORMS, type PlatformKey } from "@/lib/navigation"

export type PlatformRuntime = {
  running: boolean
  loggedIn: boolean
  reachable: boolean
}

export type PlatformRuntimeMap = Record<PlatformKey, PlatformRuntime>

const EMPTY: PlatformRuntime = { running: false, loggedIn: false, reachable: false }

export function emptyRuntime(): PlatformRuntimeMap {
  return {
    boss: { ...EMPTY },
    liepin: { ...EMPTY },
    "51job": { ...EMPTY },
    zhilian: { ...EMPTY },
  }
}

/**
 * Poll the four platform status endpoints. The backend reports both the login
 * state and whether a delivery task is currently running; the workbench uses
 * this to render a single live picture of the job search.
 */
export function usePlatformStatus(intervalMs = 6000) {
  const [status, setStatus] = useState<PlatformRuntimeMap>(emptyRuntime)
  const [lastSync, setLastSync] = useState<number | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null
    let inFlight = false

    const load = async () => {
      if (inFlight) return
      inFlight = true
      setRefreshing(true)
      const results = await Promise.all(
        PLATFORMS.map(async (platform) => {
          try {
            const controller = new AbortController()
            const timeout = setTimeout(() => controller.abort(), 4000)
            const response = await fetch(`${API_BASE}${platform.statusPath}`, {
              signal: controller.signal,
              cache: "no-store",
            })
            clearTimeout(timeout)
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            const data = await response.json()
            return {
              key: platform.key,
              value: {
                running: Boolean(data?.isRunning),
                loggedIn: Boolean(data?.isLoggedIn),
                reachable: true,
              },
            }
          } catch {
            return { key: platform.key, value: { running: false, loggedIn: false, reachable: false } }
          }
        }),
      )

      if (cancelled) return
      setStatus((current) => {
        const next = { ...current }
        for (const result of results) {
          next[result.key] = result.value
        }
        return next
      })
      setLastSync(Date.now())
      setRefreshing(false)
      inFlight = false
      timer = setTimeout(load, intervalMs)
    }

    load()

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [intervalMs, tick])

  return {
    status,
    lastSync,
    refreshing,
    refresh: () => setTick((current) => current + 1),
  }
}
