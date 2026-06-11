<script setup lang="ts">
import { computed } from 'vue'
import type { FileMeta } from '../../types'

const props = defineProps<{ file: FileMeta; removable?: boolean }>()
defineEmits<{ remove: [id: string] }>()

const sizeText = computed(() => {
  const s = props.file.size
  if (s == null) return ''
  if (s < 1024) return `${s} B`
  if (s < 1024 * 1024) return `${(s / 1024).toFixed(1)} KB`
  return `${(s / 1024 / 1024).toFixed(1)} MB`
})

const icon = computed(() => {
  const m = props.file.mimeType ?? ''
  if (m.startsWith('image/')) return '🖼️'
  if (m.includes('pdf')) return '📕'
  if (m.includes('sheet') || m.includes('excel') || m.includes('csv')) return '📊'
  if (m.includes('word') || m.includes('document')) return '📄'
  return '📎'
})
</script>

<template>
  <div class="acu-filecard" :class="`is-${file.status ?? 'ready'}`">
    <span class="acu-filecard__icon">{{ icon }}</span>
    <div class="acu-filecard__info">
      <div class="acu-filecard__name" :title="file.name">{{ file.name }}</div>
      <div class="acu-filecard__meta">
        <template v-if="file.status === 'uploading'">上传中 {{ file.progress ?? 0 }}%</template>
        <template v-else-if="file.status === 'parsing'">解析中…</template>
        <template v-else-if="file.status === 'error'">上传失败</template>
        <template v-else>{{ sizeText }}</template>
      </div>
    </div>
    <a v-if="file.url && file.status !== 'uploading'" class="acu-filecard__download" :href="file.url" :download="file.name">下载</a>
    <button v-if="removable" class="acu-filecard__remove" @click="$emit('remove', file.id)">✕</button>
  </div>
</template>

<style scoped>
.acu-filecard {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--acu-border, #e3e5ec);
  border-radius: 8px;
  background: var(--acu-bg, #fff);
  max-width: 280px;
  margin: 4px 4px 4px 0;
}
.acu-filecard.is-error { border-color: #e5484d; }
.acu-filecard__icon { font-size: 22px; }
.acu-filecard__info { min-width: 0; flex: 1; }
.acu-filecard__name {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.acu-filecard__meta { font-size: 11px; color: var(--acu-text-secondary, #888); }
.acu-filecard__download {
  font-size: 12px;
  color: var(--acu-primary, #4f6ef7);
  text-decoration: none;
  flex-shrink: 0;
}
.acu-filecard__remove {
  border: none;
  background: none;
  cursor: pointer;
  color: var(--acu-text-secondary, #999);
  flex-shrink: 0;
}
</style>
