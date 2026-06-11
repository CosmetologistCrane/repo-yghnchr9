<script setup lang="ts">
import type { MessageStatus } from '../../types'

defineProps<{ status: MessageStatus }>()

const config: Record<MessageStatus, { text: string; cls: string }> = {
  pending: { text: '待发送', cls: 'muted' },
  thinking: { text: '思考中', cls: 'running' },
  running: { text: '执行中', cls: 'running' },
  streaming: { text: '生成中', cls: 'running' },
  waiting_hitl: { text: '等待确认', cls: 'warning' },
  failed: { text: '失败', cls: 'error' },
  cancelled: { text: '已停止', cls: 'muted' },
  done: { text: '完成', cls: 'success' },
}
</script>

<template>
  <span class="acu-status" :class="`acu-status--${config[status].cls}`">
    <span v-if="config[status].cls === 'running'" class="acu-status__spinner" />
    {{ config[status].text }}
  </span>
</template>

<style scoped>
.acu-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  padding: 1px 8px;
  border-radius: 10px;
  background: var(--acu-bg-subtle, #f0f1f5);
  color: var(--acu-text-secondary, #888);
}
.acu-status--running { color: var(--acu-primary, #4f6ef7); background: #eef1fd; }
.acu-status--warning { color: #b45309; background: #fef3c7; }
.acu-status--error { color: #e5484d; background: #fdecec; }
.acu-status--success { color: #18794e; background: #e7f6ef; }
.acu-status__spinner {
  width: 9px;
  height: 9px;
  border: 1.5px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: acu-spin 0.8s linear infinite;
}
@keyframes acu-spin { to { transform: rotate(360deg); } }
</style>
