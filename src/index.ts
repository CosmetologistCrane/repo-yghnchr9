// 通用 Agent Chatbot UI 组件库入口
export * from './types'
export { createHttpAdapter } from './adapters/httpAdapter'
export type { HttpAdapterOptions } from './adapters/httpAdapter'
export { useChat } from './composables/useChat'
export type { ChatController, UseChatOptions } from './composables/useChat'
export { useVoiceInput } from './composables/useVoiceInput'

// 运行时组件
export { default as AgentChatbot } from './components/chat/AgentChatbot.vue'
export { default as MessageItem } from './components/chat/MessageItem.vue'
export { default as MessageBlock } from './components/chat/MessageBlock.vue'
export { default as MessageInput } from './components/chat/MessageInput.vue'
export { default as MessageStatusBadge } from './components/chat/MessageStatusBadge.vue'
export { default as QuickActions } from './components/chat/QuickActions.vue'
export { default as SessionSidebar } from './components/chat/SessionSidebar.vue'

// 渲染组件
export { default as MarkdownRenderer } from './components/renderers/MarkdownRenderer.vue'
export { default as CodeBlock } from './components/renderers/CodeBlock.vue'
export { default as TableRenderer } from './components/renderers/TableRenderer.vue'
export { default as ChartRenderer } from './components/renderers/ChartRenderer.vue'
export { default as FileCard } from './components/renderers/FileCard.vue'

// 表单 / HITL / 运行可视化 / 反馈
export { default as DynamicForm } from './components/forms/DynamicForm.vue'
export { default as MultiStepForm } from './components/forms/MultiStepForm.vue'
export { default as FormFieldInput } from './components/forms/FormFieldInput.vue'
export { default as ApprovalCard } from './components/hitl/ApprovalCard.vue'
export { default as ExecutionSteps } from './components/runtime/ExecutionSteps.vue'
export { default as TraceDrawer } from './components/runtime/TraceDrawer.vue'
export { default as FeedbackBar } from './components/feedback/FeedbackBar.vue'

// 配置组件
export { default as ChatbotConfigPanel } from './components/config/ChatbotConfigPanel.vue'
export { default as WelcomeConfig } from './components/config/WelcomeConfig.vue'
export { default as QuickActionsConfig } from './components/config/QuickActionsConfig.vue'
export { default as InputChannelsConfig } from './components/config/InputChannelsConfig.vue'
export { default as ComponentPolicyConfig } from './components/config/ComponentPolicyConfig.vue'
export { default as ThemeConfig } from './components/config/ThemeConfig.vue'
export { default as HitlConfig } from './components/config/HitlConfig.vue'
