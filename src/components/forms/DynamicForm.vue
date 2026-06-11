<script setup lang="ts">
import { reactive, ref } from 'vue'
import type { FormField, FormSchema } from '../../types'
import FormFieldInput from './FormFieldInput.vue'

const props = defineProps<{ schema: FormSchema; disabled?: boolean }>()
const emit = defineEmits<{ submit: [values: Record<string, unknown>]; cancel: [] }>()

const values = reactive<Record<string, unknown>>(
  Object.fromEntries(props.schema.fields.map((f) => [f.key, f.defaultValue ?? (f.type === 'checkbox' ? [] : undefined)])),
)
const errors = reactive<Record<string, string>>({})
const submitting = ref(false)

function validateField(field: FormField, value: unknown): string {
  const empty = value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)
  if (field.required && empty) return `${field.label}不能为空`
  if (!empty && field.pattern && typeof value === 'string' && !new RegExp(field.pattern).test(value)) {
    return field.patternMessage ?? `${field.label}格式不正确`
  }
  if (!empty && field.type === 'number' && typeof value === 'number') {
    if (field.min != null && value < field.min) return `${field.label}不能小于${field.min}`
    if (field.max != null && value > field.max) return `${field.label}不能大于${field.max}`
  }
  return ''
}

function validate(): boolean {
  let ok = true
  for (const f of props.schema.fields) {
    const msg = validateField(f, values[f.key])
    errors[f.key] = msg
    if (msg) ok = false
  }
  return ok
}

async function onSubmit() {
  if (!validate()) return
  submitting.value = true
  try {
    emit('submit', { ...values })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="acu-form">
    <div v-if="schema.title" class="acu-form__title">{{ schema.title }}</div>
    <div v-if="schema.description" class="acu-form__desc">{{ schema.description }}</div>
    <FormFieldInput
      v-for="field in schema.fields"
      :key="field.key"
      v-model="values[field.key]"
      :field="field"
      :error="errors[field.key]"
      :disabled="disabled || schema.submitted"
    />
    <div v-if="schema.submitted" class="acu-form__submitted">已提交</div>
    <div v-else class="acu-form__actions">
      <button class="acu-btn acu-btn--primary" :disabled="disabled || submitting" @click="onSubmit">
        {{ schema.submitText ?? '提交' }}
      </button>
      <button v-if="schema.cancelText" class="acu-btn" :disabled="disabled" @click="$emit('cancel')">
        {{ schema.cancelText }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.acu-form {
  border: 1px solid var(--acu-border, #e3e5ec);
  border-radius: 10px;
  padding: 16px;
  background: var(--acu-bg, #fff);
  max-width: 480px;
  margin: 0.5em 0;
}
.acu-form__title { font-weight: 600; font-size: 14px; margin-bottom: 4px; }
.acu-form__desc { font-size: 12px; color: var(--acu-text-secondary, #777); margin-bottom: 12px; }
.acu-form__actions { display: flex; gap: 8px; margin-top: 8px; }
.acu-form__submitted { color: #18794e; font-size: 13px; margin-top: 8px; }
.acu-btn {
  padding: 6px 16px;
  border-radius: 6px;
  border: 1px solid var(--acu-border, #d9dbe3);
  background: var(--acu-bg, #fff);
  cursor: pointer;
  font-size: 13px;
}
.acu-btn--primary {
  background: var(--acu-primary, #4f6ef7);
  border-color: var(--acu-primary, #4f6ef7);
  color: #fff;
}
.acu-btn:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
