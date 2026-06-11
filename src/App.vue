<script setup lang="ts">
import { ref } from 'vue'
import AgentChatbot from './components/chat/AgentChatbot.vue'
import ChatbotConfigPanel from './components/config/ChatbotConfigPanel.vue'
import { createMockAdapter } from './adapters/mockAdapter'
import type { ChatbotConfig } from './types'

const adapter = createMockAdapter()
const view = ref<'chat' | 'config'>('chat')
const chatbotKey = ref(0)
const savedConfig = ref<ChatbotConfig | null>(null)

const baseConfig: ChatbotConfig = {
  agentId: 'demo-agent',
  welcome: { greeting: '你好，我是企业智能助手 👋', introduction: '' },
}

// 配置保存后，将配置写回 adapter 并重新加载 Chatbot
const originalFetchConfig = adapter.fetchConfig.bind(adapter)
adapter.fetchConfig = async (agentId: string) => {
  const base = await originalFetchConfig(agentId)
  return savedConfig.value ? { ...base, ...savedConfig.value } : base
}

function onSaveConfig(config: ChatbotConfig) {
  savedConfig.value = config
  chatbotKey.value++
  view.value = 'chat'
}
</script>

<template>
  <div class="demo">
    <header class="demo__header">
      <h1>Agent Chatbot UI · Vue 3 通用组件演示</h1>
      <nav>
        <button :class="{ active: view === 'chat' }" @click="view = 'chat'">智能体运行 (Chatbot UI)</button>
        <button :class="{ active: view === 'config' }" @click="view = 'config'">智能体配置 (Chatbot 配置)</button>
      </nav>
    </header>

    <main class="demo__main">
      <AgentChatbot
        v-if="view === 'chat'"
        :key="chatbotKey"
        :adapter="adapter"
        agent-id="demo-agent"
        class="demo__chatbot"
      />
      <ChatbotConfigPanel
        v-else
        :config="savedConfig ?? baseConfig"
        class="demo__config"
        @save="onSaveConfig"
      />
    </main>
  </div>
</template>

<style>
body { margin: 0; background: #eef0f5; }
</style>

<style scoped>
.demo {
  max-width: 1100px;
  margin: 0 auto;
  padding: 20px;
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  display: flex;
  flex-direction: column;
  height: 100vh;
  box-sizing: border-box;
}
.demo__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}
.demo__header h1 { font-size: 18px; margin: 0; }
.demo__header nav { display: flex; gap: 8px; }
.demo__header nav button {
  border: 1px solid #d9dbe3;
  background: #fff;
  border-radius: 8px;
  padding: 7px 16px;
  font-size: 13px;
  cursor: pointer;
}
.demo__header nav button.active {
  background: #4f6ef7;
  border-color: #4f6ef7;
  color: #fff;
}
.demo__main { flex: 1; min-height: 0; }
.demo__chatbot { height: 100%; }
.demo__config { max-height: 100%; overflow-y: auto; }
</style>
