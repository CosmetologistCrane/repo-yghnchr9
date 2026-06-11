<script setup lang="ts">
import type { ComponentKind, ResponseComponentPolicy, ResultKind } from '../../types'

const model = defineModel<ResponseComponentPolicy>({ required: true })

const resultKinds: { key: ResultKind; label: string }[] = [
  { key: 'text', label: '文本结果' },
  { key: 'list', label: '列表结果' },
  { key: 'tabular', label: '表格类结果' },
  { key: 'metric', label: '指标/统计结果' },
  { key: 'document', label: '文档/报告结果' },
]

const componentKinds: { key: ComponentKind; label: string }[] = [
  { key: 'markdown', label: 'Markdown 文本' },
  { key: 'table', label: '表格组件' },
  { key: 'card', label: '卡片组件' },
  { key: 'chart', label: '图表组件' },
  { key: 'file', label: '文件卡片' },
]
</script>

<template>
  <div class="acu-cfg">
    <div class="acu-cfg__hint" style="margin-bottom: 10px">
      配置 Agent 返回不同结果类型时默认使用的渲染组件。
    </div>
    <div v-for="rk in resultKinds" :key="rk.key" class="acu-cfg__inline">
      <span>{{ rk.label }}</span>
      <select v-model="model[rk.key]" style="width: 160px">
        <option v-for="ck in componentKinds" :key="ck.key" :value="ck.key">{{ ck.label }}</option>
      </select>
    </div>
  </div>
</template>

<style scoped src="./config.css"></style>
