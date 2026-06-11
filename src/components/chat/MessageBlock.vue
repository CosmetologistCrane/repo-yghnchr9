<script setup lang="ts">
import type { HitlActionType, MessageContentBlock } from '../../types'
import MarkdownRenderer from '../renderers/MarkdownRenderer.vue'
import CodeBlock from '../renderers/CodeBlock.vue'
import TableRenderer from '../renderers/TableRenderer.vue'
import ChartRenderer from '../renderers/ChartRenderer.vue'
import FileCard from '../renderers/FileCard.vue'
import DynamicForm from '../forms/DynamicForm.vue'
import MultiStepForm from '../forms/MultiStepForm.vue'
import ApprovalCard from '../hitl/ApprovalCard.vue'

defineProps<{ block: MessageContentBlock; disabled?: boolean }>()
defineEmits<{
  hitlAction: [taskId: string, type: HitlActionType, payload?: Record<string, unknown>]
  formSubmit: [formId: string, values: Record<string, unknown>]
  formStepSubmit: [formId: string, step: string, values: Record<string, unknown>]
  multistepSubmit: [formId: string, values: Record<string, unknown>]
}>()
</script>

<template>
  <MarkdownRenderer v-if="block.type === 'markdown' || block.type === 'text'" :content="block.text ?? ''" />
  <CodeBlock v-else-if="block.type === 'code'" :code="block.text ?? ''" :language="block.language" />
  <TableRenderer v-else-if="block.type === 'table' && block.table" :data="block.table" />
  <ChartRenderer v-else-if="block.type === 'chart' && block.chart" :data="block.chart" />
  <FileCard v-else-if="block.type === 'file' && block.file" :file="block.file" />
  <img v-else-if="block.type === 'image' && block.url" class="acu-block__image" :src="block.url" alt="" />
  <DynamicForm
    v-else-if="block.type === 'form' && block.form"
    :schema="block.form"
    :disabled="disabled"
    @submit="(v) => $emit('formSubmit', block.form!.id, v)"
  />
  <MultiStepForm
    v-else-if="block.type === 'multistep_form' && block.multistepForm"
    :schema="block.multistepForm"
    :disabled="disabled"
    @step-submit="(step, v) => $emit('formStepSubmit', block.multistepForm!.id, step, v)"
    @submit="(v) => $emit('multistepSubmit', block.multistepForm!.id, v)"
  />
  <ApprovalCard
    v-else-if="block.type === 'hitl_approval' && block.hitl"
    :task="block.hitl"
    :disabled="disabled"
    @action="(type, payload) => $emit('hitlAction', block.hitl!.id, type, payload)"
  />
</template>

<style scoped>
.acu-block__image { max-width: 320px; border-radius: 8px; margin: 4px 0; }
</style>
