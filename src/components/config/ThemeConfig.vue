<script setup lang="ts">
import type { ChatbotTheme } from '../../types'

const model = defineModel<ChatbotTheme>({ required: true })
</script>

<template>
  <div class="acu-cfg">
    <div class="acu-cfg__row">
      <label>Chatbot 标题</label>
      <input v-model="model.title" placeholder="例如：企业智能助手" />
    </div>
    <div class="acu-cfg__row">
      <label>头像 URL</label>
      <input v-model="model.avatar" placeholder="https://…/avatar.png" />
    </div>
    <div class="acu-cfg__row">
      <label>主题色</label>
      <input v-model="model.primaryColor" type="color" style="height: 36px; padding: 2px" />
    </div>
    <div class="acu-cfg__row">
      <label>布局模式</label>
      <select v-model="model.layout">
        <option value="bubble">气泡模式</option>
        <option value="document">文档流模式</option>
      </select>
    </div>
    <div class="acu-cfg__inline">
      <span>深色模式</span>
      <input v-model="model.darkMode" type="checkbox" />
    </div>

    <div class="acu-cfg__preview">
      <div class="acu-cfg__preview-label">实时预览</div>
      <div
        class="acu-cfg__preview-card"
        :style="{ background: model.darkMode ? '#1a1d23' : '#fafbfd', color: model.darkMode ? '#e8eaf0' : 'inherit' }"
      >
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px">
          <img v-if="model.avatar" :src="model.avatar" style="width: 24px; height: 24px; border-radius: 50%" alt="" />
          <strong>{{ model.title || 'AI 助手' }}</strong>
        </div>
        <div
          :style="{
            background: model.primaryColor ?? '#4f6ef7',
            color: '#fff',
            borderRadius: model.layout === 'document' ? '4px' : '12px',
            padding: '8px 12px',
            display: 'inline-block',
            fontSize: '13px',
          }"
        >
          这是一条用户消息预览
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped src="./config.css"></style>
