<script setup lang="ts">
import type { InputChannelConfig } from '../../types'

const model = defineModel<InputChannelConfig>({ required: true })

const channels: { key: 'text' | 'voice' | 'file' | 'image'; label: string }[] = [
  { key: 'text', label: '文本输入' },
  { key: 'voice', label: '语音输入' },
  { key: 'file', label: '文件上传' },
  { key: 'image', label: '图片上传' },
]
</script>

<template>
  <div class="acu-cfg">
    <div v-for="ch in channels" :key="ch.key" class="acu-cfg__inline">
      <span>{{ ch.label }}</span>
      <input v-model="model[ch.key]" type="checkbox" />
    </div>
    <div v-if="model.file" class="acu-cfg__row" style="margin-top: 12px">
      <label>允许的文件类型 (accept)</label>
      <input v-model="model.accept" placeholder="例如 .pdf,.docx,.xlsx,image/*" />
    </div>
    <div v-if="model.file" class="acu-cfg__row">
      <label>文件大小上限 (MB)</label>
      <input v-model.number="model.maxFileSizeMB" type="number" min="1" />
    </div>
    <div class="acu-cfg__hint">关闭的输入类型在 Chatbot 前端将不可用。</div>
  </div>
</template>

<style scoped src="./config.css"></style>
