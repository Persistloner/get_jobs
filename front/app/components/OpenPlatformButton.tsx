'use client'

import { useState } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'
import StatusDialog from '@/app/components/StatusDialog'
import { Button } from '@/components/ui/button'
import { API_BASE } from '@/lib/api'
import type { PlatformKey } from '@/lib/navigation'

const platformNames: Record<PlatformKey, string> = {
  boss: 'Boss直聘',
  liepin: '猎聘',
  '51job': '51job',
  zhilian: '智联招聘',
}

export default function OpenPlatformButton({ platform }: { platform: PlatformKey }) {
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const platformName = platformNames[platform]

  const openPlatform = async () => {
    setOpening(true)
    try {
      const response = await fetch(
        `${API_BASE}/api/playwright/open-platform?platform=${encodeURIComponent(platform)}`,
      )
      const result = await response.json().catch(() => ({}))
      if (!response.ok || !result.success) {
        throw new Error(result.message || `HTTP ${response.status}`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : `打开${platformName}失败，请检查后端服务。`)
    } finally {
      setOpening(false)
    }
  }

  return (
    <>
      <Button
        onClick={openPlatform}
        disabled={opening}
        size="sm"
        variant="outline"
        title={`打开${platformName}登录页面`}
      >
        {opening ? (
          <Loader2 className="animate-spin" strokeWidth={1.8} />
        ) : (
          <ExternalLink strokeWidth={1.8} />
        )}
        {opening ? '打开中…' : platformName}
      </Button>
      <StatusDialog
        open={error !== null}
        onClose={() => setError(null)}
        tone="error"
        title={`无法打开${platformName}`}
        message={error ?? ''}
      />
    </>
  )
}
