import type {
  ChatAdapter, ChatbotConfig, ChatMessage, ChatSession, FileMeta,
  HitlActionType, MessageFeedback, SendMessageOptions, StreamEvent, TraceNode,
} from '../types'

export interface HttpAdapterOptions {
  baseUrl: string
  headers?: Record<string, string> | (() => Record<string, string>)
}

/** 标准 HTTP + SSE 适配器，按需求表中的 API 约定实现 */
export function createHttpAdapter(opts: HttpAdapterOptions): ChatAdapter {
  const headers = () => ({
    'Content-Type': 'application/json',
    ...(typeof opts.headers === 'function' ? opts.headers() : opts.headers),
  })

  async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${opts.baseUrl}${path}`, {
      method,
      headers: headers(),
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`${method} ${path} failed: ${res.status}`)
    const text = await res.text()
    return (text ? JSON.parse(text) : undefined) as T
  }

  async function stream(path: string, body: unknown, signal: AbortSignal | undefined, onEvent: (e: StreamEvent) => void) {
    const res = await fetch(`${opts.baseUrl}${path}`, {
      method: 'POST',
      headers: { ...headers(), Accept: 'text/event-stream' },
      body: JSON.stringify(body),
      signal,
    })
    if (!res.ok || !res.body) throw new Error(`stream failed: ${res.status}`)
    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let idx: number
      while ((idx = buffer.indexOf('\n\n')) >= 0) {
        const raw = buffer.slice(0, idx)
        buffer = buffer.slice(idx + 2)
        const dataLines = raw.split('\n').filter((l) => l.startsWith('data:'))
        if (!dataLines.length) continue
        const payload = dataLines.map((l) => l.slice(5).trim()).join('\n')
        if (payload === '[DONE]') return
        try {
          onEvent(JSON.parse(payload) as StreamEvent)
        } catch {
          // 忽略无法解析的事件
        }
      }
    }
  }

  return {
    fetchConfig: (agentId) => req('GET', `/api/agents/${agentId}/chatbot-config`),
    createSession: (agentId) => req('POST', '/api/chat/sessions', { agentId }),
    listSessions: (agentId) => req('GET', `/api/chat/sessions?agentId=${agentId}`),
    deleteSession: (id) => req('DELETE', `/api/chat/sessions/${id}`),
    updateSessionTitle: (id, title) => req('PUT', `/api/chat/sessions/${id}/title`, { title }),
    listMessages: (id) => req('GET', `/api/chat/sessions/${id}/messages`),
    sendMessage: (o: SendMessageOptions) =>
      stream('/api/chat/stream', {
        sessionId: o.sessionId,
        text: o.text,
        attachments: o.attachments?.map((a) => a.id),
      }, o.signal, o.onEvent),
    retryMessage: (messageId, o) =>
      stream(`/api/chat/messages/${messageId}/retry`, { sessionId: o.sessionId }, o.signal, o.onEvent),
    cancelTask: (messageId) => req('POST', `/api/runtime/tasks/${messageId}/cancel`),
    uploadFile: async (file: File): Promise<FileMeta> => {
      const form = new FormData()
      form.append('file', file)
      const h = headers() as Record<string, string>
      delete h['Content-Type']
      const res = await fetch(`${opts.baseUrl}/api/chat/files`, { method: 'POST', headers: h, body: form })
      if (!res.ok) throw new Error(`upload failed: ${res.status}`)
      return res.json()
    },
    transcribeAudio: async (blob: Blob): Promise<string> => {
      const form = new FormData()
      form.append('audio', blob)
      const h = headers() as Record<string, string>
      delete h['Content-Type']
      const res = await fetch(`${opts.baseUrl}/api/chat/audio/transcribe`, { method: 'POST', headers: h, body: form })
      if (!res.ok) throw new Error(`transcribe failed: ${res.status}`)
      const data = await res.json()
      return data.text
    },
    submitHitlAction: (taskId: string, action: HitlActionType, payload?: Record<string, unknown>) =>
      req('POST', `/api/hitl/tasks/${taskId}/actions`, { action, payload }),
    submitForm: (formId, values) => req('POST', `/api/chat/forms/${formId}/submit`, { values }),
    submitFormStep: (formId, step, values) =>
      req('POST', `/api/chat/forms/${formId}/steps/${step}/submit`, { values }),
    submitFeedback: (messageId: string, feedback: MessageFeedback) =>
      feedback.correction !== undefined
        ? req('POST', `/api/chat/messages/${messageId}/correction`, feedback)
        : req('POST', `/api/chat/messages/${messageId}/feedback`, feedback),
    fetchTrace: (traceId: string): Promise<TraceNode> => req('GET', `/api/traces/${traceId}`),
  } satisfies ChatAdapter
}

export type { ChatMessage, ChatSession, ChatbotConfig }
