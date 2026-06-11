<script setup lang="ts">
import { ref } from 'vue'
import type { RuntimeStep } from '../../types'

defineProps<{ steps: RuntimeStep[] }>()

const expanded = ref(false)

const typeIcon: Record<RuntimeStep['type'], string> = {
  intent: '🎯', retrieval: '🔍', planning: '🗺️', tool_call: '🔧', llm: '🧠', hitl: '👤', custom: '⚙️',
}
const statusIcon: Record<RuntimeStep['status'], string> = {
  running: '⏳', done: '✓', failed: '✗', skipped: '−',
}
</script>

<template>
  <div v-if="steps.length" class="acu-steps">
    <button class="acu-steps__toggle" @click="expanded = !expanded">
      <span>执行步骤 ({{ steps.filter((s) => s.status === 'done').length }}/{{ steps.length }})</span>
      <span>{{ expanded ? '▲' : '▼' }}</span>
    </button>
    <transition name="acu-steps">
      <ul v-if="expanded" class="acu-steps__list">
        <li v-for="step in steps" :key="step.id" class="acu-steps__item" :class="`is-${step.status}`">
          <span class="acu-steps__status">{{ statusIcon[step.status] }}</span>
          <span class="acu-steps__icon">{{ typeIcon[step.type] }}</span>
          <div class="acu-steps__body">
            <div class="acu-steps__title">{{ step.title }}</div>
            <div v-if="step.detail" class="acu-steps__detail">{{ step.detail }}</div>
          </div>
          <span v-if="step.startedAt && step.finishedAt" class="acu-steps__time">
            {{ ((step.finishedAt - step.startedAt) / 1000).toFixed(1) }}s
          </span>
        </li>
      </ul>
    </transition>
  </div>
</template>

<style scoped>
.acu-steps { margin: 6px 0; }
.acu-steps__toggle {
  display: flex;
  gap: 8px;
  align-items: center;
  border: 1px solid var(--acu-border, #e3e5ec);
  background: var(--acu-bg-subtle, #f7f8fb);
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 12px;
  color: var(--acu-text-secondary, #666);
  cursor: pointer;
}
.acu-steps__list { list-style: none; margin: 6px 0 0; padding: 0; }
.acu-steps__item {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 5px 10px;
  font-size: 12px;
  border-left: 2px solid var(--acu-border, #e3e5ec);
  margin-left: 8px;
}
.acu-steps__item.is-running { border-left-color: var(--acu-primary, #4f6ef7); }
.acu-steps__item.is-failed { border-left-color: #e5484d; }
.acu-steps__status { width: 14px; }
.acu-steps__item.is-done .acu-steps__status { color: #18794e; }
.acu-steps__item.is-failed .acu-steps__status { color: #e5484d; }
.acu-steps__body { flex: 1; min-width: 0; }
.acu-steps__title { font-weight: 500; }
.acu-steps__detail { color: var(--acu-text-secondary, #999); margin-top: 1px; }
.acu-steps__time { color: var(--acu-text-secondary, #aaa); }
</style>
