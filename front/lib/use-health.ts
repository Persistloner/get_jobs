"use client"

import { useEffect, useState } from "react"
import { API_BASE } from "@/lib/api"

export type HealthState = "up" | "degraded" | "down" | "unknown"

export function useHealth(intervalMs = 30000) {
  const [health, setHealth] = useState<HealthState>("unknown")
  const [latency, setLatency] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null

    const check = async () => {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 3500)
      const started = performance.now()
      try {
        let response = await fetch(`${API_BASE}/api/health`, {
          signal: controller.signal,
          cache: "no-store",
        })
        if (response.status === 404) {
          response = await fetch(`${API_BASE}/actuator/health`, { signal: controller.signal })
        }
        if (!response.ok) throw new Error(`status ${response.status}`)
        const data = await response.json()
        const raw = String(data?.status ?? data?.state ?? "").toUpperCase()
        if (cancelled) return
        setHealth(raw === "UP" || raw === "HEALTHY" ? "up" : raw === "DEGRADED" || raw === "WARN" ? "degraded" : "down")
        setLatency(Math.round(performance.now() - started))
      } catch {
        if (!cancelled) setHealth("unknown")
      } finally {
        clearTimeout(timeout)
        if (!cancelled) timer = setTimeout(check, intervalMs)
      }
    }

    check()
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [intervalMs])

  return { health, latency }
}
