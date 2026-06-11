/** 通用 Agent Chatbot UI 类型定义 */

// ========== 消息 ==========
export type MessageRole = 'user' | 'assistant' | 'system'

export type MessageStatus =
  | 'pending'      // 待发送
  | 'thinking'     // 思考中
  | 'running'      // 执行中
  | 'streaming'    // 流式输出中
  | 'waiting_hitl' // 等待人工确认
  | 'failed'       // 失败
  | 'cancelled'    // 已停止
  | 'done'         // 完成

export type MessageContentType =
  | 'text'
  | 'markdown'
  | 'code'
  | 'table'
  | 'chart'
  | 'file'
  | 'form'
  | 'multistep_form'
  | 'hitl_approval'
  | 'image'

export interface MessageContentBlock {
  type: MessageContentType
  /** markdown / text / code 内容 */
  text?: string
  /** code 语言 */
  language?: string
  /** 表格数据 */
  table?: TableData
  /** 图表 Schema (ECharts option) */
  chart?: ChartData
  /** 文件卡片 */
  file?: FileMeta
  /** 动态表单 Schema */
  form?: FormSchema
  /** 多步骤表单 Schema */
  multistepForm?: MultiStepFormSchema
  /** HITL 审批卡片 */
  hitl?: HitlTask
  /** 图片地址 */
  url?: string
}

export interface ChatMessage {
  id: string
  sessionId: string
  role: MessageRole
  status: MessageStatus
  blocks: MessageContentBlock[]
  createdAt: number
  /** 运行步骤(意图识别/检索/规划/工具调用) */
  steps?: RuntimeStep[]
  traceId?: string
  attachments?: FileMeta[]
  feedback?: MessageFeedback
  error?: string
}

// ========== 结构化数据 ==========
export interface TableData {
  columns: { key: string; title: string; sortable?: boolean }[]
  rows: Record<string, unknown>[]
}

export interface ChartData {
  /** ECharts option 对象 */
  option: Record<string, unknown>
  height?: number
}

export interface FileMeta {
  id: string
  name: string
  size?: number
  mimeType?: string
  url?: string
  status?: 'uploading' | 'parsing' | 'ready' | 'error'
  progress?: number
}

// ========== 动态表单 ==========
export type FormFieldType =
  | 'input' | 'textarea' | 'number' | 'select' | 'radio'
  | 'checkbox' | 'switch' | 'date'

export interface FormField {
  key: string
  label: string
  type: FormFieldType
  placeholder?: string
  required?: boolean
  options?: { label: string; value: string | number | boolean }[]
  defaultValue?: unknown
  pattern?: string
  patternMessage?: string
  min?: number
  max?: number
}

export interface FormSchema {
  id: string
  title?: string
  description?: string
  fields: FormField[]
  submitText?: string
  cancelText?: string
  submitted?: boolean
}

export interface MultiStepFormStep {
  key: string
  title: string
  description?: string
  fields: FormField[]
}

export interface MultiStepFormSchema {
  id: string
  title?: string
  steps: MultiStepFormStep[]
  /** 提交前是否展示确认页 */
  confirmBeforeSubmit?: boolean
  submitted?: boolean
}

// ========== HITL ==========
export type HitlActionType = 'approve' | 'reject' | 'modify' | 'supplement'

export interface HitlAction {
  type: HitlActionType
  label: string
  /** modify/supplement 时弹出的表单 */
  form?: FormSchema
  /** reject 时是否要求填写原因 */
  requireReason?: boolean
}

export interface HitlTask {
  id: string
  title: string
  description?: string
  /** 待确认的字段内容 */
  fields?: { label: string; value: string }[]
  actions: HitlAction[]
  status: 'pending' | 'approved' | 'rejected' | 'modified' | 'expired'
  resolvedAction?: HitlActionType
  resolvedPayload?: Record<string, unknown>
}

// ========== 运行可视化 ==========
export type RuntimeStepType = 'intent' | 'retrieval' | 'planning' | 'tool_call' | 'llm' | 'hitl' | 'custom'

export interface RuntimeStep {
  id: string
  type: RuntimeStepType
  title: string
  detail?: string
  status: 'running' | 'done' | 'failed' | 'skipped'
  startedAt?: number
  finishedAt?: number
}

export interface TraceNode {
  id: string
  name: string
  type: string
  durationMs?: number
  input?: string
  output?: string
  children?: TraceNode[]
}

// ========== 反馈 ==========
export interface MessageFeedback {
  rating?: 'up' | 'down'
  correction?: string
}

// ========== 会话 ==========
export interface ChatSession {
  id: string
  title: string
  createdAt: number
  updatedAt: number
}

// ========== 快捷指令 ==========
export interface QuickAction {
  id: string
  label: string
  /** 点击后发送的消息内容 */
  prompt: string
  icon?: string
  order?: number
}

// ========== 输入能力配置 ==========
export interface InputChannelConfig {
  text: boolean
  voice: boolean
  file: boolean
  image: boolean
  /** 允许上传的文件类型 */
  accept?: string
  maxFileSizeMB?: number
}

// ========== 组件策略 ==========
export type ResultKind = 'text' | 'list' | 'tabular' | 'metric' | 'document'
export type ComponentKind = 'markdown' | 'table' | 'card' | 'chart' | 'file'

export type ResponseComponentPolicy = Partial<Record<ResultKind, ComponentKind>>

// ========== 主题 ==========
export interface ChatbotTheme {
  title?: string
  avatar?: string
  userAvatar?: string
  primaryColor?: string
  /** 'bubble' 气泡 | 'document' 文档流 */
  layout?: 'bubble' | 'document'
  darkMode?: boolean
}

// ========== Chatbot 整体配置 ==========
export interface ChatbotConfig {
  agentId: string
  welcome?: {
    greeting: string
    introduction?: string
  }
  quickActions?: QuickAction[]
  inputChannels?: InputChannelConfig
  componentPolicy?: ResponseComponentPolicy
  theme?: ChatbotTheme
  hitl?: {
    cardStyle?: 'default' | 'compact' | 'detailed'
    defaultActions?: HitlActionType[]
  }
}

// ========== SSE 流式事件 ==========
export type StreamEventType =
  | 'message_start'
  | 'text_delta'
  | 'block'          // 完整结构化块(表格/图表/表单/HITL等)
  | 'step'           // 运行步骤更新
  | 'status'         // 消息状态变更
  | 'message_end'
  | 'error'

export interface StreamEvent {
  type: StreamEventType
  messageId: string
  delta?: string
  block?: MessageContentBlock
  step?: RuntimeStep
  status?: MessageStatus
  error?: string
  traceId?: string
}

// ========== 适配器接口(对接后端 API) ==========
export interface SendMessageOptions {
  sessionId: string
  text: string
  attachments?: FileMeta[]
  signal?: AbortSignal
  onEvent: (event: StreamEvent) => void
}

export interface ChatAdapter {
  /** 获取 Chatbot 配置: GET /api/agents/{id}/chatbot-config */
  fetchConfig(agentId: string): Promise<ChatbotConfig>
  /** 创建会话: POST /api/chat/sessions */
  createSession(agentId: string): Promise<ChatSession>
  /** 会话列表: GET /api/chat/sessions */
  listSessions(agentId: string): Promise<ChatSession[]>
  /** 删除会话: DELETE /api/chat/sessions/{id} */
  deleteSession(sessionId: string): Promise<void>
  /** 修改标题: PUT /api/chat/sessions/{id}/title */
  updateSessionTitle(sessionId: string, title: string): Promise<void>
  /** 历史消息: GET /api/chat/sessions/{id}/messages */
  listMessages(sessionId: string): Promise<ChatMessage[]>
  /** 发送消息(SSE 流式): POST /api/chat/stream */
  sendMessage(options: SendMessageOptions): Promise<void>
  /** 重试消息: POST /api/chat/messages/{id}/retry */
  retryMessage(messageId: string, options: SendMessageOptions): Promise<void>
  /** 停止生成: POST /api/runtime/tasks/{id}/cancel */
  cancelTask(messageId: string): Promise<void>
  /** 上传文件: POST /api/chat/files */
  uploadFile(file: File, onProgress?: (pct: number) => void): Promise<FileMeta>
  /** 语音转写: POST /api/chat/audio/transcribe */
  transcribeAudio?(blob: Blob): Promise<string>
  /** HITL 操作: POST /api/hitl/tasks/{id}/actions */
  submitHitlAction(taskId: string, action: HitlActionType, payload?: Record<string, unknown>): Promise<void>
  /** 表单提交: POST /api/chat/forms/{id}/submit */
  submitForm(formId: string, values: Record<string, unknown>): Promise<void>
  /** 分步表单提交: POST /api/chat/forms/{id}/steps/{step}/submit */
  submitFormStep?(formId: string, step: string, values: Record<string, unknown>): Promise<void>
  /** 反馈: POST /api/chat/messages/{id}/feedback */
  submitFeedback(messageId: string, feedback: MessageFeedback): Promise<void>
  /** Trace 详情: GET /api/traces/{traceId} */
  fetchTrace?(traceId: string): Promise<TraceNode>
}
