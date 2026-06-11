<script setup lang="ts">
import { ref } from 'vue'
import type { ChatbotTheme, ChatMessage, HitlActionType, MessageFeedback, TraceNode } from '../../types'
import MessageBlock from './MessageBlock.vue'
import MessageStatusBadge from './MessageStatusBadge.vue'
import ExecutionSteps from '../runtime/ExecutionSteps.vue'
import FeedbackBar from '../feedback/FeedbackBar.vue'
import FileCard from '../renderers/FileCard.vue'
import TraceDrawer from '../runtime/TraceDrawer.vue'

const props = defineProps<{
  message: ChatMessage
  theme?: ChatbotTheme
  fetchTrace?: (traceId: string) => Promise<TraceNode>
}>()
defineEmits<{
  retry: [messageId: string]
  feedback: [messageId: string, f: MessageFeedback]
  hitlAction: [messageId: string, taskId: string, type: HitlActionType, payload?: Record<string, unknown>]
  formSubmit: [messageId: string, formId: string, values: Record<string, unknown>]
  formStepSubmit: [formId: string, step: string, values: Record<string, unknown>]
  multistepSubmit: [messageId: string, formId: string, values: Record<string, unknown>]
}>()

const traceOpen = ref(false)

const isUser = props.message.role === 'user'
</script>

<template>
  <div class="acu-msg" :class="[isUser ? 'acu-msg--user' : 'acu-msg--assistant', `acu-msg--${theme?.layout ?? 'bubble'}`]">
    <div class="acu-msg__avatar">
      <img v-if="isUser ? theme?.userAvatar : theme?.avatar" :src="isUser ? theme?.userAvatar : theme?.avatar" alt="" />
      <span v-else>{{ isUser ? '我' : 'AI' }}</span>
    </div>

    <div class="acu-msg__main">
      <div v-if="!isUser" class="acu-msg__meta">
        <MessageStatusBadge :status="message.status" />
        <button
          v-if="message.traceId && fetchTrace"
          class="acu-msg__trace-btn"
          @click="traceOpen = true"
        >查看 Trace</button>
      </div>

      <ExecutionSteps v-if="!isUser && message.steps?.length" :steps="message.steps" />

      <div class="acu-msg__bubble">
        <div v-if="message.attachments?.length" class="acu-msg__attachments">
          <FileCard v-for="f in message.attachments" :key="f.id" :file="f" />
        </div>
        <template v-if="message.blocks.length">
          <MessageBlock
            v-for="(block, i) in message.blocks"
            :key="i"
            :block="block"
            :disabled="message.status === 'failed' || message.status === 'cancelled'"
            @hitl-action="(taskId, type, payload) => $emit('hitlAction', message.id, taskId, type, payload)"
            @form-submit="(formId, v) => $emit('formSubmit', message.id, formId, v)"
            @form-step-submit="(formId, step, v) => $emit('formStepSubmit', formId, step, v)"
            @multistep-submit="(formId, v) => $emit('multistepSubmit', message.id, formId, v)"
          />
        </template>
        <div v-else-if="message.status === 'thinking'" class="acu-msg__thinking">
          <span /><span /><span />
        </div>
        <div v-if="message.error" class="acu-msg__error">{{ message.error }}</div>
      </div>

      <div v-if="!isUser && (message.status === 'failed' || message.status === 'cancelled')" class="acu-msg__actions">
        <button class="acu-msg__retry" @click="$emit('retry', message.id)">重试</button>
      </div>

      <FeedbackBar
        v-if="!isUser && message.status === 'done'"
        :feedback="message.feedback"
        @feedback="(f) => $emit('feedback', message.id, f)"
      />
    </div>

    <TraceDrawer
      :open="traceOpen"
      :trace-id="message.traceId ?? null"
      :fetch-trace="fetchTrace"
      @close="traceOpen = false"
    />
  </div>
</template>

<style scoped>
.acu-msg { display: flex; gap: 10px; margin-bottom: 18px; }
.acu-msg--user { flex-direction: row-reverse; }
.acu-msg__avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--acu-primary, #4f6ef7);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
  overflow: hidden;
}
.acu-msg--user .acu-msg__avatar { background: #8a94a6; }
.acu-msg__avatar img { width: 100%; height: 100%; object-fit: cover; }
.acu-msg__main { max-width: min(720px, 85%); min-width: 0; }
.acu-msg--user .acu-msg__main { display: flex; flex-direction: column; align-items: flex-end; }
.acu-msg__meta { display: flex; gap: 8px; align-items: center; margin-bottom: 4px; }
.acu-msg__trace-btn {
  border: none;
  background: none;
  color: var(--acu-primary, #4f6ef7);
  font-size: 11px;
  cursor: pointer;
  padding: 0;
}
.acu-msg--bubble .acu-msg__bubble {
  background: var(--acu-bg, #fff);
  border: 1px solid var(--acu-border, #e8eaf0);
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 14px;
}
.acu-msg--bubble.acu-msg--user .acu-msg__bubble {
  background: var(--acu-primary, #4f6ef7);
  border-color: var(--acu-primary, #4f6ef7);
  color: #fff;
}
.acu-msg--document .acu-msg__bubble { font-size: 14px; padding: 2px 0; }
.acu-msg__thinking { display: flex; gap: 4px; padding: 4px 0; }
.acu-msg__thinking span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--acu-text-secondary, #aaa);
  animation: acu-bounce 1.2s infinite;
}
.acu-msg__thinking span:nth-child(2) { animation-delay: 0.15s; }
.acu-msg__thinking span:nth-child(3) { animation-delay: 0.3s; }
@keyframes acu-bounce { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-4px); } }
.acu-msg__error { color: #e5484d; font-size: 12px; margin-top: 6px; }
.acu-msg__actions { margin-top: 6px; }
.acu-msg__retry {
  border: 1px solid var(--acu-border, #d9dbe3);
  background: var(--acu-bg, #fff);
  border-radius: 6px;
  padding: 3px 12px;
  font-size: 12px;
  cursor: pointer;
}
.acu-msg__attachments { display: flex; flex-wrap: wrap; }
</style>
