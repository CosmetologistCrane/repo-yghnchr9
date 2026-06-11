<script setup lang="ts">
import { ref } from 'vue'
import type { HitlAction, HitlActionType, HitlTask } from '../../types'
import DynamicForm from '../forms/DynamicForm.vue'

const props = defineProps<{ task: HitlTask; disabled?: boolean }>()
const emit = defineEmits<{ action: [type: HitlActionType, payload?: Record<string, unknown>] }>()

const activeAction = ref<HitlAction | null>(null)
const rejectReason = ref('')

const statusText: Record<HitlTask['status'], string> = {
  pending: '待确认',
  approved: '已同意',
  rejected: '已拒绝',
  modified: '已修改',
  expired: '已过期',
}

function onClick(action: HitlAction) {
  if (props.task.status !== 'pending' || props.disabled) return
  if (action.form || action.requireReason) {
    activeAction.value = activeAction.value?.type === action.type ? null : action
    rejectReason.value = ''
  } else {
    emit('action', action.type)
  }
}

function onFormSubmit(values: Record<string, unknown>) {
  if (!activeAction.value) return
  emit('action', activeAction.value.type, values)
  activeAction.value = null
}

function onRejectSubmit() {
  if (!activeAction.value) return
  emit('action', activeAction.value.type, { reason: rejectReason.value })
  activeAction.value = null
}
</script>

<template>
  <div class="acu-hitl" :class="`is-${task.status}`">
    <div class="acu-hitl__header">
      <span class="acu-hitl__badge">人工确认</span>
      <span class="acu-hitl__status">{{ statusText[task.status] }}</span>
    </div>
    <div class="acu-hitl__title">{{ task.title }}</div>
    <div v-if="task.description" class="acu-hitl__desc">{{ task.description }}</div>

    <div v-if="task.fields?.length" class="acu-hitl__fields">
      <div v-for="(f, i) in task.fields" :key="i" class="acu-hitl__field">
        <span class="acu-hitl__field-label">{{ f.label }}</span>
        <span class="acu-hitl__field-value">{{ f.value }}</span>
      </div>
    </div>

    <div v-if="task.status === 'pending'" class="acu-hitl__actions">
      <button
        v-for="action in task.actions"
        :key="action.type"
        class="acu-btn"
        :class="{
          'acu-btn--primary': action.type === 'approve',
          'acu-btn--danger': action.type === 'reject',
          'acu-btn--active': activeAction?.type === action.type,
        }"
        :disabled="disabled"
        @click="onClick(action)"
      >
        {{ action.label }}
      </button>
    </div>

    <!-- 拒绝原因输入 -->
    <div v-if="activeAction?.requireReason && !activeAction.form" class="acu-hitl__reason">
      <textarea v-model="rejectReason" rows="2" placeholder="请输入原因…" />
      <button class="acu-btn acu-btn--danger" :disabled="!rejectReason.trim()" @click="onRejectSubmit">确认</button>
    </div>

    <!-- 修改/补充信息表单 -->
    <DynamicForm v-if="activeAction?.form" :schema="activeAction.form" @submit="onFormSubmit" />

    <div v-if="task.status !== 'pending'" class="acu-hitl__resolved">
      已处理：{{ task.actions.find((a) => a.type === task.resolvedAction)?.label ?? statusText[task.status] }}
      <template v-if="task.resolvedPayload?.reason">（原因：{{ task.resolvedPayload.reason }}）</template>
    </div>
  </div>
</template>

<style scoped>
.acu-hitl {
  border: 1px solid var(--acu-primary, #4f6ef7);
  border-radius: 10px;
  padding: 14px 16px;
  background: var(--acu-bg, #fff);
  max-width: 480px;
  margin: 0.5em 0;
}
.acu-hitl.is-approved { border-color: #18794e; }
.acu-hitl.is-rejected { border-color: #e5484d; }
.acu-hitl__header { display: flex; justify-content: space-between; margin-bottom: 8px; }
.acu-hitl__badge {
  font-size: 11px;
  background: var(--acu-primary, #4f6ef7);
  color: #fff;
  padding: 2px 8px;
  border-radius: 4px;
}
.acu-hitl__status { font-size: 12px; color: var(--acu-text-secondary, #888); }
.acu-hitl__title { font-weight: 600; font-size: 14px; }
.acu-hitl__desc { font-size: 13px; color: var(--acu-text-secondary, #666); margin-top: 4px; }
.acu-hitl__fields {
  margin: 10px 0;
  border: 1px solid var(--acu-border, #eef0f4);
  border-radius: 6px;
  padding: 8px 12px;
  background: var(--acu-bg-subtle, #fafbfd);
}
.acu-hitl__field { display: flex; justify-content: space-between; font-size: 13px; padding: 3px 0; }
.acu-hitl__field-label { color: var(--acu-text-secondary, #777); }
.acu-hitl__actions { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.acu-hitl__reason { display: flex; gap: 8px; margin-top: 10px; align-items: flex-start; }
.acu-hitl__reason textarea {
  flex: 1;
  border: 1px solid var(--acu-border, #d9dbe3);
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 13px;
  font-family: inherit;
}
.acu-hitl__resolved { margin-top: 10px; font-size: 13px; color: var(--acu-text-secondary, #666); }
.acu-btn {
  padding: 6px 16px;
  border-radius: 6px;
  border: 1px solid var(--acu-border, #d9dbe3);
  background: var(--acu-bg, #fff);
  cursor: pointer;
  font-size: 13px;
}
.acu-btn--primary { background: var(--acu-primary, #4f6ef7); border-color: var(--acu-primary, #4f6ef7); color: #fff; }
.acu-btn--danger { color: #e5484d; border-color: #e5484d; }
.acu-btn--active { outline: 2px solid var(--acu-primary, #4f6ef7); }
.acu-btn:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
