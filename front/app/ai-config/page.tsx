'use client'

import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Info, Plus, Save, Trash2 } from 'lucide-react'
import PageHeader from '@/app/components/PageHeader'
import StatusBadge from '@/app/components/StatusBadge'
import StatusDialog from '@/app/components/StatusDialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { API_BASE } from '@/lib/api'
import { cn } from '@/lib/utils'

function parseMessages(raw: unknown): string[] {
  if (typeof raw !== 'string' || !raw.trim()) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.map((item) => String(item ?? ''))
  } catch {
    // 兼容旧版本保存的一整段普通文本
  }
  return [raw]
}

type DialogState = { tone: 'success' | 'error' | 'info'; title: string; message: string } | null

export default function FixedGreetingConfigPage() {
  const [messages, setMessages] = useState<string[]>([''])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dialog, setDialog] = useState<DialogState>(null)

  useEffect(() => {
    fetch(`${API_BASE}/api/boss/config`)
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((result) => {
        const loaded = parseMessages(result?.config?.sayHi)
        setMessages(loaded.length > 0 ? loaded : [''])
      })
      .catch((error) => console.error('加载固定打招呼语失败:', error))
      .finally(() => setLoading(false))
  }, [])

  const updateMessage = (index: number, value: string) => {
    setMessages((current) =>
      current.map((message, itemIndex) => (itemIndex === index ? value : message)),
    )
  }

  const addMessage = () => setMessages((current) => [...current, ''])

  const removeMessage = (index: number) => {
    setMessages((current) =>
      current.length <= 1 ? current : current.filter((_, itemIndex) => itemIndex !== index),
    )
  }

  const moveMessage = (index: number, direction: -1 | 1) => {
    setMessages((current) => {
      const target = index + direction
      if (target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const normalized = messages.map((message) => message.trim())
  const hasEmpty = normalized.some((message) => !message)
  const canSave = !loading && !saving && normalized.length > 0 && !hasEmpty

  const save = async () => {
    if (!canSave) {
      setDialog({
        tone: 'info',
        title: '还不能保存',
        message: '请填写所有消息段，空段无法保存。',
      })
      return
    }

    setSaving(true)
    try {
      const response = await fetch(`${API_BASE}/api/boss/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sayHi: JSON.stringify(normalized) }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || `HTTP ${response.status}`)
      setMessages(normalized)
      setDialog({
        tone: 'success',
        title: '打招呼语已保存',
        message: `共 ${normalized.length} 段消息，将在下次启动投递时生效。`,
      })
    } catch (error) {
      setDialog({
        tone: 'error',
        title: '保存失败',
        message: error instanceof Error ? error.message : '请检查服务器连接。',
      })
    } finally {
      setSaving(false)
    }
  }

  const previewMessages = normalized.filter(Boolean)

  return (
    <div>
      <PageHeader
        eyebrow="SETTINGS 06"
        title="固定打招呼语"
        subtitle="首次沟通时按顺序连续发送，继续沟通仍使用原有逻辑"
        status={
          <StatusBadge tone={hasEmpty ? 'warn' : 'live'}>
            {hasEmpty ? '存在空段' : `${messages.length} 段 · 可保存`}
          </StatusBadge>
        }
        actions={
          <Button onClick={save} size="sm" disabled={!canSave}>
            <Save strokeWidth={1.8} />
            {saving ? '保存中…' : '保存配置'}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Editor */}
        <section className="overflow-hidden rounded-lg border border-border bg-surface shadow-panel">
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-faint">01</span>
                <h2 className="text-[14px] font-semibold tracking-normal">消息段</h2>
              </div>
              <p className="mt-1 text-[12px] leading-5 text-muted-foreground">
                每一段都是一条独立消息，投递时按列表顺序立即连续发送。
              </p>
            </div>
            <span className="font-mono text-[10px] tabular-nums text-faint">
              {messages.length} SEG
            </span>
          </div>

          <div className="divide-y divide-border">
            {messages.map((message, index) => (
              <div key={index} className="flex gap-3 px-5 py-4">
                <div className="flex flex-col items-center">
                  <span
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-[4px] border font-mono text-[10px]",
                      message.trim()
                        ? "border-accent/40 bg-accent-soft text-foreground"
                        : "border-border bg-surface-2 text-faint",
                    )}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {index < messages.length - 1 && <span className="mt-2 h-full w-px bg-border" />}
                </div>

                <div className="min-w-0 flex-1">
                  <Textarea
                    value={message}
                    onChange={(event) => updateMessage(index, event.target.value)}
                    placeholder="请输入这一段打招呼内容"
                    rows={4}
                    className="min-h-[96px]"
                  />
                  <div className="mt-2 flex items-center justify-between">
                    <span className={cn("font-mono text-[10px]", message.trim() ? "text-faint" : "text-warning")}>
                      {message.trim() ? `${message.trim().length} 字` : "空段"}
                    </span>
                    <div className="flex items-center gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`上移第 ${index + 1} 段`}
                        onClick={() => moveMessage(index, -1)}
                        disabled={index === 0}
                      >
                        <ArrowUp strokeWidth={1.7} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`下移第 ${index + 1} 段`}
                        onClick={() => moveMessage(index, 1)}
                        disabled={index === messages.length - 1}
                      >
                        <ArrowDown strokeWidth={1.7} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`删除第 ${index + 1} 段`}
                        onClick={() => removeMessage(index)}
                        disabled={messages.length <= 1}
                        className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                      >
                        <Trash2 strokeWidth={1.7} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border p-4">
            <Button type="button" variant="outline" size="sm" onClick={addMessage}>
              <Plus strokeWidth={1.8} />
              新增消息段
            </Button>
          </div>
        </section>

        {/* Preview */}
        <aside className="space-y-4">
          <section className="rounded-lg border border-border bg-surface p-4 shadow-panel xl:sticky xl:top-[72px]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-faint">02</span>
                <h2 className="text-[14px] font-semibold tracking-normal">发送预览</h2>
              </div>
              <span className="font-mono text-[9px] uppercase text-faint">first contact</span>
            </div>

            <div className="mt-4 space-y-2.5">
              {loading ? (
                <div className="py-8 text-center text-[11px] text-faint">读取中…</div>
              ) : previewMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-border-strong px-4 py-8 text-center">
                  <p className="text-[12px] text-foreground-2">还没有可预览的消息</p>
                  <p className="mt-1 text-[11px] text-faint">在左侧输入第一段打招呼语</p>
                </div>
              ) : (
                previewMessages.map((message, index) => {
                  const previewText = message.length > 110 ? `${message.slice(0, 110)}…` : message
                  return (
                    <div key={index} className="flex items-start gap-2">
                      <span className="mt-2 font-mono text-[9px] text-faint">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <p className="ml-auto max-w-[88%] whitespace-pre-wrap rounded-[6px] rounded-br-[2px] border border-accent/30 bg-accent-soft px-3 py-2 text-[12px] leading-5 text-foreground">
                        {previewText}
                      </p>
                    </div>
                  )
                })
              )}
            </div>

            <div className="mt-4 flex items-center gap-2 border-t border-border pt-3">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span className="text-[11px] text-muted-foreground">按顺序立即连续发送，无间隔</span>
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface p-4 shadow-panel">
            <div className="flex gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.6} />
              <div className="text-[11px] leading-5 text-muted-foreground">
                <p>固定话术为空或包含空段时不能保存，也不能启动投递。</p>
                <p className="mt-1.5">继续沟通仍使用平台页配置的随机消息。</p>
              </div>
            </div>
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
