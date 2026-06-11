<script setup lang="ts">
import type { ChatbotConfig, HitlActionType, HitlTask } from '../../types'
import ApprovalCard from '../hitl/ApprovalCard.vue'

const model = defineModel<NonNullable<ChatbotConfig['hitl']>>({ required: true })

const actionOptions: { key: HitlActionType; label: string }[] = [
  { key: 'approve', label: '同意' },
  { key: 'reject', label: '拒绝' },
  { key: 'modify', label: '修改' },
  { key: 'supplement', label: '补充信息' },
]

function toggleAction(key: HitlActionType, checked: boolean) {
  const set = new Set(model.value.defaultActions ?? [])
  if (checked) set.add(key)
  else set.delete(key)
  model.value.defaultActions = [...set]
}

const previewTask = (): HitlTask => ({
  id: 'preview',
  title: '示例：发起报销审批',
  description: 'Agent 即将提交报销单，请确认以下信息。',
  fields: [
    { label: '报销金额', value: '¥1,280.00' },
    { label: '费用类型', value: '差旅费' },
  ],
  actions: (model.value.defaultActions ?? ['approve', 'reject']).map((t) => ({
    type: t,
    label: actionOptions.find((a) => a.key === t)?.label ?? t,
    requireReason: t === 'reject',
  })),
  status: 'pending',
})
</script>

<template>
  <div class="acu-cfg">
    <div class="acu-cfg__row">
      <label>审批卡片样式</label>
      <select v-model="model.cardStyle">
        <option value="default">默认</option>
        <option value="compact">紧凑</option>
        <option value="detailed">详细</option>
      </select>
    </div>
    <div class="acu-cfg__row">
      <label>默认操作按钮</label>
      <div v-for="opt in actionOptions" :key="opt.key" class="acu-cfg__inline">
        <span>{{ opt.label }}</span>
        <input
          type="checkbox"
          :checked="model.defaultActions?.includes(opt.key)"
          @change="toggleAction(opt.key, ($event.target as HTMLInputElement).checked)"
        />
      </div>
    </div>
    <div class="acu-cfg__preview">
      <div class="acu-cfg__preview-label">卡片预览</div>
      <ApprovalCard :task="previewTask()" disabled />
    </div>
  </div>
</template>

<style scoped src="./config.css"></style>
