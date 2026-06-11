<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import type { ChatAdapter, QuickAction } from '../../types'
import { useChat } from '../../composables/useChat'
import SessionSidebar from './SessionSidebar.vue'
import MessageItem from './MessageItem.vue'
import MessageInput from './MessageInput.vue'
import QuickActions from './QuickActions.vue'

const props = defineProps<{
  adapter: ChatAdapter
  agentId: string
  /** 是否展示会话侧边栏 */
  showSidebar?: boolean
}>()

const chat = useChat({ adapter: props.adapter, agentId: props.agentId })
const {
  config, sessions, currentSession, messages, isStreaming, pendingFiles, hasMessages,
} = chat

const listEl = ref<HTMLDivElement | null>(null)
const ready = ref(false)

const theme = computed(() => config.value?.theme)

const cssVars = computed(() => ({
  '--acu-primary': theme.value?.primaryColor ?? '#4f6ef7',
}))

onMounted(async () => {
  await chat.init()
  ready.value = true
})

watch(() => messages.value.map((m) => m.blocks.length + m.status).join(), async () => {
  await nextTick()
  listEl.value?.scrollTo({ top: listEl.value.scrollHeight })
})

function onQuickAction(action: QuickAction) {
  chat.sendMessage(action.prompt)
}

defineExpose({ chat })
</script>

<template>
  <div class="acu-chatbot" :class="{ 'acu-chatbot--dark': theme?.darkMode }" :style="cssVars">
    <SessionSidebar
      v-if="showSidebar !== false"
      :sessions="sessions"
      :current-id="currentSession?.id"
      @select="chat.openSession"
      @create="chat.newSession"
      @delete="chat.deleteSession"
      @rename="chat.renameSession"
    />

    <div class="acu-chatbot__main">
      <header class="acu-chatbot__header">
        <img v-if="theme?.avatar" class="acu-chatbot__avatar" :src="theme.avatar" alt="" />
        <span class="acu-chatbot__title">{{ theme?.title ?? config?.welcome?.greeting ?? 'AI 助手' }}</span>
      </header>

      <div ref="listEl" class="acu-chatbot__messages">
        <!-- 欢迎语 + Agent 介绍 -->
        <div v-if="!hasMessages && config?.welcome" class="acu-chatbot__welcome">
          <div class="acu-chatbot__welcome-greeting">{{ config.welcome.greeting }}</div>
          <div v-if="config.welcome.introduction" class="acu-chatbot__welcome-intro">
            {{ config.welcome.introduction }}
          </div>
          <QuickActions
            v-if="config.quickActions?.length"
            :actions="config.quickActions"
            @trigger="onQuickAction"
          />
        </div>

        <MessageItem
          v-for="msg in messages"
          :key="msg.id"
          :message="msg"
          :theme="theme"
          :fetch-trace="adapter.fetchTrace?.bind(adapter)"
          @retry="chat.retryMessage"
          @feedback="chat.submitFeedback"
          @hitl-action="chat.submitHitlAction"
          @form-submit="chat.submitForm"
          @form-step-submit="chat.submitFormStep"
          @multistep-submit="chat.submitMultiStepForm"
        />
      </div>

      <div class="acu-chatbot__footer">
        <QuickActions
          v-if="hasMessages && config?.quickActions?.length"
          :actions="config.quickActions"
          @trigger="onQuickAction"
        />
        <MessageInput
          :channels="config?.inputChannels"
          :pending-files="pendingFiles"
          :is-streaming="isStreaming"
          :transcribe="adapter.transcribeAudio?.bind(adapter)"
          @send="chat.sendMessage"
          @stop="chat.stopGeneration"
          @upload="chat.uploadFile"
          @remove-file="chat.removePendingFile"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.acu-chatbot {
  display: flex;
  height: 100%;
  min-height: 480px;
  background: var(--acu-bg-page, #f6f7fa);
  border: 1px solid var(--acu-border, #e8eaf0);
  border-radius: 12px;
  overflow: hidden;
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: var(--acu-text, #1f2329);
}
.acu-chatbot--dark {
  --acu-bg: #23262e;
  --acu-bg-subtle: #2b2f38;
  --acu-bg-page: #1a1d23;
  --acu-border: #3a3f4a;
  --acu-text: #e8eaf0;
  --acu-text-secondary: #9aa3b2;
}
.acu-chatbot__main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.acu-chatbot__header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--acu-border, #e8eaf0);
  background: var(--acu-bg, #fff);
}
.acu-chatbot__avatar { width: 26px; height: 26px; border-radius: 50%; }
.acu-chatbot__title { font-weight: 600; font-size: 15px; }
.acu-chatbot__messages { flex: 1; overflow-y: auto; padding: 18px; }
.acu-chatbot__welcome {
  background: var(--acu-bg, #fff);
  border: 1px solid var(--acu-border, #e8eaf0);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
}
.acu-chatbot__welcome-greeting { font-size: 17px; font-weight: 600; margin-bottom: 6px; }
.acu-chatbot__welcome-intro { font-size: 13px; color: var(--acu-text-secondary, #666); line-height: 1.6; }
.acu-chatbot__footer { padding: 0 18px 10px; }
</style>
