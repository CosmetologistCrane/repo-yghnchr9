<script setup lang="ts">
import { ref, watch } from 'vue'
import type { TraceNode } from '../../types'
import TraceNodeView from './TraceNodeView.vue'

const props = defineProps<{
  open: boolean
  traceId: string | null
  fetchTrace?: (traceId: string) => Promise<TraceNode>
}>()
const emit = defineEmits<{ close: [] }>()

const root = ref<TraceNode | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

watch(() => [props.open, props.traceId] as const, async ([open, traceId]) => {
  if (!open || !traceId || !props.fetchTrace) return
  loading.value = true
  error.value = null
  root.value = null
  try {
    root.value = await props.fetchTrace(traceId)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Trace 加载失败'
  } finally {
    loading.value = false
  }
}, { immediate: true })
</script>

<template>
  <Teleport to="body">
    <transition name="acu-drawer">
      <div v-if="open" class="acu-drawer__mask" @click.self="emit('close')">
        <div class="acu-drawer">
          <div class="acu-drawer__header">
            <span>执行链路 Trace</span>
            <button class="acu-drawer__close" @click="emit('close')">✕</button>
          </div>
          <div class="acu-drawer__body">
            <div v-if="loading" class="acu-drawer__hint">加载中…</div>
            <div v-else-if="error" class="acu-drawer__hint acu-drawer__hint--error">{{ error }}</div>
            <TraceNodeView v-else-if="root" :node="root" :depth="0" />
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<style scoped>
.acu-drawer__mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 1000;
}
.acu-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(480px, 90vw);
  background: #fff;
  box-shadow: -4px 0 16px rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
}
.acu-drawer__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid var(--acu-border, #e3e5ec);
  font-weight: 600;
  font-size: 14px;
}
.acu-drawer__close { border: none; background: none; cursor: pointer; font-size: 14px; }
.acu-drawer__body { flex: 1; overflow-y: auto; padding: 16px; }
.acu-drawer__hint { color: var(--acu-text-secondary, #888); font-size: 13px; }
.acu-drawer__hint--error { color: #e5484d; }
.acu-drawer-enter-active, .acu-drawer-leave-active { transition: opacity 0.2s; }
.acu-drawer-enter-from, .acu-drawer-leave-to { opacity: 0; }
</style>
