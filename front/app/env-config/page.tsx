'use client'

import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import PageHeader from '@/app/components/PageHeader'
import StatusBadge from '@/app/components/StatusBadge'
import StatusDialog from '@/app/components/StatusDialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { API_BASE } from '@/lib/api'

type DialogState = { tone: 'success' | 'error'; title: string; message: string } | null

export default function EnvConfig() {
  const [envConfig, setEnvConfig] = useState({
    hookUrl: '',
    botIsSend: 0,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dialog, setDialog] = useState<DialogState>(null)

  const fetchConfig = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/api/config`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!response.ok) throw new Error('获取配置失败')

      const result = await response.json()

      if (result.success && result.data) {
        const rawBotIsSend = String(result.data.BOT_IS_SEND ?? '').trim().toLowerCase()
        setEnvConfig({
          hookUrl: result.data.HOOK_URL || '',
          botIsSend: rawBotIsSend === '1' || rawBotIsSend === 'true' ? 1 : 0,
        })
      }
    } catch (error) {
      console.error('获取配置失败:', error)
      setDialog({
        tone: 'error',
        title: '读取配置失败',
        message: '请检查后端服务是否正常运行。',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConfig()
  }, [])

  const handleSave = async () => {
    try {
      setSaving(true)
      const response = await fetch(`${API_BASE}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          HOOK_URL: envConfig.hookUrl,
          BOT_IS_SEND: String(envConfig.botIsSend ?? 0),
        }),
      })

      if (!response.ok) throw new Error('保存配置失败')

      const result = await response.json()
      if (result.success) {
        setDialog({ tone: 'success', title: '配置已保存', message: '环境变量已写入配置。' })
      } else {
        throw new Error(result.message || '保存配置失败')
      }
    } catch (error) {
      console.error('保存配置失败:', error)
      setDialog({
        tone: 'error',
        title: '保存失败',
        message: error instanceof Error ? error.message : '网络或服务异常。',
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="SETTINGS 07"
        title="环境配置"
        subtitle="管理通知 Webhook 与运行开关"
        status={
          <StatusBadge tone={envConfig.botIsSend ? 'live' : 'off'}>
            {envConfig.botIsSend ? '通知已开启' : '通知已关闭'}
          </StatusBadge>
        }
        actions={
          <Button onClick={handleSave} size="sm" disabled={loading || saving}>
            <Save strokeWidth={1.8} />
            {saving ? '保存中…' : '保存配置'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="overflow-hidden rounded-lg border border-border bg-surface shadow-panel">
          <div className="border-b border-border px-5 py-4">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-faint">01</span>
              <h2 className="text-[14px] font-semibold tracking-normal">企业微信 Webhook</h2>
            </div>
            <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
              配置群机器人后，投递进展会推送到对应群聊。
            </p>
          </div>

          <div className="space-y-5 p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Label htmlFor="botIsSend">消息推送</Label>
                <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                  关闭后不会发送任何通知，投递任务本身不受影响。
                </p>
              </div>
              <Switch
                id="botIsSend"
                checked={envConfig.botIsSend === 1}
                onCheckedChange={(checked) => setEnvConfig({ ...envConfig, botIsSend: checked ? 1 : 0 })}
                aria-label="企业微信发送开关"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hookUrl">Webhook URL</Label>
              <Input
                id="hookUrl"
                type="text"
                value={envConfig.hookUrl}
                onChange={(event) => setEnvConfig({ ...envConfig, hookUrl: event.target.value })}
                placeholder="https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=your_key"
              />
              <p className="text-[11px] text-faint">
                企业微信群机器人的 webhook 地址，用于接收通知消息。
              </p>
            </div>
          </div>

          {loading && (
            <div className="border-t border-border px-5 py-3">
              <p className="text-[11px] text-faint">正在读取配置…</p>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <section className="rounded-lg border border-border bg-surface p-4 shadow-panel">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-faint">02</span>
              <h2 className="text-[14px] font-semibold tracking-normal">安全提示</h2>
            </div>
            <p className="mt-3 text-[12px] leading-6 text-muted-foreground">
              这些环境变量会保存到项目根目录的{' '}
              <code className="rounded-[3px] bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] text-foreground-2">
                .env
              </code>{' '}
              文件中。请勿将包含敏感信息的文件提交到版本控制系统。
            </p>
          </section>

          <section className="rounded-lg border border-border bg-surface p-4 shadow-panel">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] text-faint">03</span>
              <h2 className="text-[14px] font-semibold tracking-normal">配置项</h2>
            </div>
            <dl className="mt-3 space-y-2.5">
              {[
                ['HOOK_URL', '群机器人地址'],
                ['BOT_IS_SEND', '推送开关，0 关闭 / 1 开启'],
              ].map(([key, description]) => (
                <div key={key} className="flex items-baseline justify-between gap-3">
                  <dt className="font-mono text-[11px] text-foreground-2">{key}</dt>
                  <dd className="text-right text-[11px] text-faint">{description}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>

      <StatusDialog
        open={dialog !== null}
        onClose={() => setDialog(null)}
        tone={dialog?.tone ?? 'info'}
        title={dialog?.title ?? ''}
        message={dialog?.message ?? ''}
      />
    </div>
  )
}
