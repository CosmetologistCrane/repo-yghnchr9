<script setup lang="ts">
import { computed } from 'vue'
import type { QuickAction } from '../../types'

const props = defineProps<{ actions: QuickAction[] }>()
defineEmits<{ trigger: [action: QuickAction] }>()

const sorted = computed(() => [...props.actions].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)))
</script>

<template>
  <div v-if="sorted.length" class="acu-quick">
    <button
      v-for="action in sorted"
      :key="action.id"
      class="acu-quick__item"
      @click="$emit('trigger', action)"
    >
      <span v-if="action.icon">{{ action.icon }}</span>
      {{ action.label }}
    </button>
  </div>
</template>

<style scoped>
.acu-quick { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0; }
.acu-quick__item {
  border: 1px solid var(--acu-border, #d9dbe3);
  background: var(--acu-bg, #fff);
  border-radius: 16px;
  padding: 6px 14px;
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  gap: 4px;
  align-items: center;
}
.acu-quick__item:hover {
  border-color: var(--acu-primary, #4f6ef7);
  color: var(--acu-primary, #4f6ef7);
}
</style>
