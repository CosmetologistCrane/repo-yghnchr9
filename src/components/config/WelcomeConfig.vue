<script setup lang="ts">
import type { ChatbotConfig } from '../../types'

const model = defineModel<NonNullable<ChatbotConfig['welcome']>>({ required: true })
</script>

<template>
  <div class="acu-cfg">
    <div class="acu-cfg__row">
      <label>欢迎语</label>
      <input v-model="model.greeting" placeholder="例如：你好，我是企业智能助手" />
    </div>
    <div class="acu-cfg__row">
      <label>Agent 介绍</label>
      <textarea v-model="model.introduction" rows="3" placeholder="介绍 Agent 能力与使用方式" />
    </div>
    <div class="acu-cfg__preview">
      <div class="acu-cfg__preview-label">预览</div>
      <div class="acu-cfg__preview-card">
        <div class="acu-cfg__preview-greeting">{{ model.greeting || '（欢迎语）' }}</div>
        <div class="acu-cfg__preview-intro">{{ model.introduction || '（Agent 介绍）' }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped src="./config.css"></style>
