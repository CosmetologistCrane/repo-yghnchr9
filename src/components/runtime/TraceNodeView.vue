<script setup lang="ts">
import type { TraceNode } from '../../types'

defineOptions({ name: 'TraceNodeView' })
defineProps<{ node: TraceNode; depth?: number }>()
</script>

<template>
  <div class="acu-trace-node" :style="{ marginLeft: `${(depth ?? 0) * 16}px` }">
    <div class="acu-trace-node__row">
      <span class="acu-trace-node__type">{{ node.type }}</span>
      <span class="acu-trace-node__name">{{ node.name }}</span>
      <span v-if="node.durationMs != null" class="acu-trace-node__duration">{{ node.durationMs }}ms</span>
    </div>
    <pre v-if="node.input" class="acu-trace-node__io">输入: {{ node.input }}</pre>
    <pre v-if="node.output" class="acu-trace-node__io">输出: {{ node.output }}</pre>
    <TraceNodeView v-for="child in node.children ?? []" :key="child.id" :node="child" :depth="(depth ?? 0) + 1" />
  </div>
</template>

<style scoped>
.acu-trace-node { margin-bottom: 6px; }
.acu-trace-node__row { display: flex; gap: 8px; align-items: center; font-size: 13px; }
.acu-trace-node__type {
  background: var(--acu-bg-subtle, #eef0f6);
  border-radius: 4px;
  padding: 1px 6px;
  font-size: 11px;
  color: var(--acu-text-secondary, #666);
}
.acu-trace-node__name { font-weight: 500; }
.acu-trace-node__duration { color: var(--acu-text-secondary, #999); font-size: 11px; }
.acu-trace-node__io {
  background: var(--acu-bg-subtle, #f7f8fb);
  border-radius: 4px;
  padding: 4px 8px;
  font-size: 11px;
  margin: 2px 0;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
