<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { ChatbotConfig } from '../../types'
import WelcomeConfig from './WelcomeConfig.vue'
import QuickActionsConfig from './QuickActionsConfig.vue'
import InputChannelsConfig from './InputChannelsConfig.vue'
import ComponentPolicyConfig from './ComponentPolicyConfig.vue'
import ThemeConfig from './ThemeConfig.vue'
import HitlConfig from './HitlConfig.vue'

const props = defineProps<{ config: ChatbotConfig }>()
const emit = defineEmits<{ save: [config: ChatbotConfig] }>()

const tabs = [
  { key: 'welcome', label: '欢迎语' },
  { key: 'quickActions', label: '快捷指令' },
  { key: 'inputChannels', label: '输入能力' },
  { key: 'componentPolicy', label: '组件策略' },
  { key: 'hitl', label: 'HITL 卡片' },
  { key: 'theme', label: '主题样式' },
] as const

const activeTab = ref<(typeof tabs)[number]['key']>('welcome')

const draft = reactive<ChatbotConfig>(normalize(props.config))

watch(() => props.config, (c) => Object.assign(draft, normalize(c)))

function normalize(c: ChatbotConfig): ChatbotConfig {
  return {
    ...c,
    welcome: c.welcome ?? { greeting: '', introduction: '' },
    quickActions: c.quickActions ?? [],
    inputChannels: c.inputChannels ?? { text: true, voice: false, file: true, image: true },
    componentPolicy: c.componentPolicy ?? { text: 'markdown', tabular: 'table', metric: 'chart', list: 'markdown', document: 'file' },
    theme: c.theme ?? { layout: 'bubble', primaryColor: '#4f6ef7' },
    hitl: c.hitl ?? { cardStyle: 'default', defaultActions: ['approve', 'reject'] },
  }
}
</script>

<template>
  <div class="acu-config-panel">
    <nav class="acu-config-panel__tabs">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="acu-config-panel__tab"
        :class="{ active: activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </button>
    </nav>

    <div class="acu-config-panel__body">
      <WelcomeConfig v-if="activeTab === 'welcome'" v-model="draft.welcome!" />
      <QuickActionsConfig v-else-if="activeTab === 'quickActions'" v-model="draft.quickActions!" />
      <InputChannelsConfig v-else-if="activeTab === 'inputChannels'" v-model="draft.inputChannels!" />
      <ComponentPolicyConfig v-else-if="activeTab === 'componentPolicy'" v-model="draft.componentPolicy!" />
      <HitlConfig v-else-if="activeTab === 'hitl'" v-model="draft.hitl!" />
      <ThemeConfig v-else-if="activeTab === 'theme'" v-model="draft.theme!" />
    </div>

    <footer class="acu-config-panel__footer">
      <button class="acu-config-panel__save" @click="emit('save', JSON.parse(JSON.stringify(draft)))">
        保存配置
      </button>
    </footer>
  </div>
</template>

<style scoped>
.acu-config-panel {
  border: 1px solid var(--acu-border, #e8eaf0);
  border-radius: 12px;
  background: #fff;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.acu-config-panel__tabs {
  display: flex;
  border-bottom: 1px solid var(--acu-border, #e8eaf0);
  overflow-x: auto;
}
.acu-config-panel__tab {
  border: none;
  background: none;
  padding: 12px 16px;
  font-size: 13px;
  cursor: pointer;
  color: var(--acu-text-secondary, #666);
  border-bottom: 2px solid transparent;
  white-space: nowrap;
}
.acu-config-panel__tab.active {
  color: var(--acu-primary, #4f6ef7);
  border-bottom-color: var(--acu-primary, #4f6ef7);
  font-weight: 600;
}
.acu-config-panel__body { padding: 18px; flex: 1; overflow-y: auto; }
.acu-config-panel__footer {
  padding: 12px 18px;
  border-top: 1px solid var(--acu-border, #e8eaf0);
  text-align: right;
}
.acu-config-panel__save {
  background: var(--acu-primary, #4f6ef7);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px 22px;
  font-size: 13px;
  cursor: pointer;
}
</style>
