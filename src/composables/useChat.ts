import { computed, reactive, ref, shallowRef } from 'vue'
import type {
  ChatAdapter, ChatbotConfig, ChatMessage, ChatSession, FileMeta,
  HitlActionType, MessageContentBlock, MessageFeedback, StreamEvent,
} from '../types'

let uid = 0
const genId = (prefix: string) => `${prefix}_${Date.now()}_${++uid}`

export interface UseChatOptions {
  adapter: ChatAdapter
  agentId: string
}

export function useChat(options: UseChatOptions) {
  const { adapter, agentId } = options

  const config = ref<ChatbotConfig | null>(null)
  const sessions = ref<ChatSession[]>([])
  const currentSession = ref<ChatSession | null>(null)
  const messages = ref<ChatMessage[]>([])
  const isStreaming = ref(false)
  const pendingFiles = ref<FileMeta[]>([])
  const error = ref<string | null>(null)
  const abortController = shallowRef<AbortController | null>(null)

  const hasMessages = computed(() => messages.value.length > 0)

  async function init() {
    config.value = await adapter.fetchConfig(agentId)
    sessions.value = await adapter.listSessions(agentId)
    if (sessions.value.length) await openSession(sessions.value[0].id)
    else await newSession()
  }

  async function newSession() {
    const session = await adapter.createSession(agentId)
    sessions.value = [session, ...sessions.value.filter((s) => s.id !== session.id)]
    currentSession.value = session
    messages.value = []
  }

  async function openSession(sessionId: string) {
    const session = sessions.value.find((s) => s.id === sessionId)
    if (!session) return
    currentSession.value = session
    messages.value = await adapter.listMessages(sessionId)
  }

  async function deleteSession(sessionId: string) {
    await adapter.deleteSession(sessionId)
    sessions.value = sessions.value.filter((s) => s.id !== sessionId)
    if (currentSession.value?.id === sessionId) {
      if (sessions.value.length) await openSession(sessions.value[0].id)
      else await newSession()
    }
  }

  async function renameSession(sessionId: string, title: string) {
    await adapter.updateSessionTitle(sessionId, title)
    const s = sessions.value.find((x) => x.id === sessionId)
    if (s) s.title = title
  }

  function applyEvent(msg: ChatMessage, event: StreamEvent) {
    switch (event.type) {
      case 'message_start':
        msg.status = 'thinking'
        break
      case 'text_delta': {
        const last = msg.blocks[msg.blocks.length - 1]
        if (last && last.type === 'markdown') last.text = (last.text ?? '') + (event.delta ?? '')
        else msg.blocks.push({ type: 'markdown', text: event.delta ?? '' })
        msg.status = 'streaming'
        break
      }
      case 'block':
        if (event.block) {
          msg.blocks.push(event.block)
          if (event.block.type === 'hitl_approval') msg.status = 'waiting_hitl'
        }
        break
      case 'step':
        if (event.step) {
          msg.steps = msg.steps ?? []
          const idx = msg.steps.findIndex((s) => s.id === event.step!.id)
          if (idx >= 0) msg.steps[idx] = event.step
          else msg.steps.push(event.step)
        }
        break
      case 'status':
        if (event.status) msg.status = event.status
        break
      case 'message_end':
        if (msg.status !== 'waiting_hitl' && msg.status !== 'failed') msg.status = 'done'
        if (event.traceId) msg.traceId = event.traceId
        break
      case 'error':
        msg.status = 'failed'
        msg.error = event.error
        break
    }
  }

  async function runStream(
    assistantMsg: ChatMessage,
    fn: (signal: AbortSignal, onEvent: (e: StreamEvent) => void) => Promise<void>,
  ) {
    isStreaming.value = true
    error.value = null
    const controller = new AbortController()
    abortController.value = controller
    try {
      await fn(controller.signal, (e) => applyEvent(assistantMsg, e))
      if (assistantMsg.status === 'streaming' || assistantMsg.status === 'thinking' || assistantMsg.status === 'running') {
        assistantMsg.status = 'done'
      }
    } catch (e) {
      if (controller.signal.aborted) {
        assistantMsg.status = 'cancelled'
      } else {
        assistantMsg.status = 'failed'
        assistantMsg.error = e instanceof Error ? e.message : String(e)
        error.value = assistantMsg.error
      }
    } finally {
      isStreaming.value = false
      abortController.value = null
    }
  }

  async function sendMessage(text: string) {
    if (!currentSession.value || (!text.trim() && !pendingFiles.value.length) || isStreaming.value) return
    const sessionId = currentSession.value.id
    const attachments = pendingFiles.value.filter((f) => f.status === 'ready')
    pendingFiles.value = []

    const userMsg: ChatMessage = reactive({
      id: genId('msg'), sessionId, role: 'user', status: 'done',
      blocks: [{ type: 'markdown', text } as MessageContentBlock],
      attachments, createdAt: Date.now(),
    })
    messages.value.push(userMsg)

    const assistantMsg: ChatMessage = reactive({
      id: genId('msg'), sessionId, role: 'assistant', status: 'thinking',
      blocks: [], createdAt: Date.now(),
    })
    messages.value.push(assistantMsg)

    await runStream(assistantMsg, (signal, onEvent) =>
      adapter.sendMessage({ sessionId, text, attachments, signal, onEvent }))

    // 首轮对话后自动生成标题
    if (currentSession.value && messages.value.length <= 2 && currentSession.value.title === '新会话') {
      const title = text.slice(0, 20) || '新会话'
      renameSession(sessionId, title).catch(() => {})
    }
  }

  async function retryMessage(messageId: string) {
    const idx = messages.value.findIndex((m) => m.id === messageId)
    if (idx < 0 || !currentSession.value) return
    const msg = messages.value[idx]
    msg.blocks = []
    msg.steps = []
    msg.error = undefined
    msg.status = 'thinking'
    await runStream(msg, (signal, onEvent) =>
      adapter.retryMessage(messageId, {
        sessionId: currentSession.value!.id, text: '', signal, onEvent,
      }))
  }

  async function stopGeneration() {
    abortController.value?.abort()
    const last = messages.value[messages.value.length - 1]
    if (last && last.role === 'assistant') {
      try { await adapter.cancelTask(last.id) } catch { /* 任务可能已结束 */ }
    }
  }

  async function uploadFile(file: File) {
    const placeholder: FileMeta = reactive({
      id: genId('file'), name: file.name, size: file.size,
      mimeType: file.type, status: 'uploading', progress: 0,
    })
    pendingFiles.value.push(placeholder)
    try {
      const meta = await adapter.uploadFile(file, (pct) => { placeholder.progress = pct })
      Object.assign(placeholder, meta, { status: 'ready', progress: 100 })
    } catch {
      placeholder.status = 'error'
    }
  }

  function removePendingFile(fileId: string) {
    pendingFiles.value = pendingFiles.value.filter((f) => f.id !== fileId)
  }

  async function submitHitlAction(messageId: string, taskId: string, action: HitlActionType, payload?: Record<string, unknown>) {
    const msg = messages.value.find((m) => m.id === messageId)
    const block = msg?.blocks.find((b) => b.hitl?.id === taskId)
    await adapter.submitHitlAction(taskId, action, payload)
    if (block?.hitl) {
      block.hitl.status = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'modified'
      block.hitl.resolvedAction = action
      block.hitl.resolvedPayload = payload
    }
    // 审批后继续执行: 运行时通过同一消息继续推送事件
    if (msg && action !== 'reject') {
      msg.status = 'running'
      await runStream(msg, (signal, onEvent) =>
        adapter.retryMessage(messageId, { sessionId: msg.sessionId, text: '', signal, onEvent }))
    } else if (msg) {
      msg.status = 'done'
    }
  }

  async function submitForm(messageId: string, formId: string, values: Record<string, unknown>) {
    await adapter.submitForm(formId, values)
    const msg = messages.value.find((m) => m.id === messageId)
    const block = msg?.blocks.find((b) => b.form?.id === formId)
    if (block?.form) block.form.submitted = true
  }

  async function submitFormStep(formId: string, step: string, values: Record<string, unknown>) {
    await adapter.submitFormStep?.(formId, step, values)
  }

  async function submitMultiStepForm(messageId: string, formId: string, values: Record<string, unknown>) {
    await adapter.submitForm(formId, values)
    const msg = messages.value.find((m) => m.id === messageId)
    const block = msg?.blocks.find((b) => b.multistepForm?.id === formId)
    if (block?.multistepForm) block.multistepForm.submitted = true
  }

  async function submitFeedback(messageId: string, feedback: MessageFeedback) {
    await adapter.submitFeedback(messageId, feedback)
    const msg = messages.value.find((m) => m.id === messageId)
    if (msg) msg.feedback = { ...msg.feedback, ...feedback }
  }

  return {
    config, sessions, currentSession, messages, isStreaming, pendingFiles, error, hasMessages,
    init, newSession, openSession, deleteSession, renameSession,
    sendMessage, retryMessage, stopGeneration,
    uploadFile, removePendingFile,
    submitHitlAction, submitForm, submitFormStep, submitMultiStepForm, submitFeedback,
  }
}

export type ChatController = ReturnType<typeof useChat>
