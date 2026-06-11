<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import type { FormField, MultiStepFormSchema } from '../../types'
import FormFieldInput from './FormFieldInput.vue'

const props = defineProps<{ schema: MultiStepFormSchema; disabled?: boolean }>()
const emit = defineEmits<{
  stepSubmit: [stepKey: string, values: Record<string, unknown>]
  submit: [values: Record<string, unknown>]
}>()

const current = ref(0)
const confirming = ref(false)
const values = reactive<Record<string, unknown>>({})
const errors = reactive<Record<string, string>>({})

for (const step of props.schema.steps) {
  for (const f of step.fields) {
    values[f.key] = f.defaultValue ?? (f.type === 'checkbox' ? [] : undefined)
  }
}

const step = computed(() => props.schema.steps[current.value])
const isLast = computed(() => current.value === props.schema.steps.length - 1)

function validateStep(): boolean {
  let ok = true
  for (const f of step.value.fields) {
    const v = values[f.key]
    const empty = v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)
    errors[f.key] = f.required && empty ? `${f.label}不能为空` : ''
    if (errors[f.key]) ok = false
  }
  return ok
}

function next() {
  if (!validateStep()) return
  emit('stepSubmit', step.value.key, stepValues(step.value.fields))
  if (isLast.value) {
    if (props.schema.confirmBeforeSubmit) confirming.value = true
    else emit('submit', { ...values })
  } else {
    current.value++
  }
}

function prev() {
  if (confirming.value) confirming.value = false
  else if (current.value > 0) current.value--
}

function confirmSubmit() {
  emit('submit', { ...values })
}

function stepValues(fields: FormField[]) {
  return Object.fromEntries(fields.map((f) => [f.key, values[f.key]]))
}

function displayValue(v: unknown): string {
  if (v === undefined || v === null || v === '') return '-'
  return Array.isArray(v) ? v.join(', ') : String(v)
}
</script>

<template>
  <div class="acu-msform">
    <div v-if="schema.title" class="acu-msform__title">{{ schema.title }}</div>

    <!-- 步骤条 -->
    <div class="acu-msform__steps">
      <div
        v-for="(s, i) in schema.steps"
        :key="s.key"
        class="acu-msform__step"
        :class="{ active: i === current && !confirming, done: i < current || confirming }"
      >
        <span class="acu-msform__step-dot">{{ i < current || confirming ? '✓' : i + 1 }}</span>
        <span class="acu-msform__step-title">{{ s.title }}</span>
      </div>
      <div v-if="schema.confirmBeforeSubmit" class="acu-msform__step" :class="{ active: confirming }">
        <span class="acu-msform__step-dot">{{ schema.steps.length + 1 }}</span>
        <span class="acu-msform__step-title">确认</span>
      </div>
    </div>

    <div v-if="schema.submitted" class="acu-msform__submitted">已提交</div>

    <!-- 确认页 -->
    <template v-else-if="confirming">
      <div v-for="s in schema.steps" :key="s.key" class="acu-msform__confirm-group">
        <div class="acu-msform__confirm-title">{{ s.title }}</div>
        <div v-for="f in s.fields" :key="f.key" class="acu-msform__confirm-row">
          <span class="acu-msform__confirm-label">{{ f.label }}</span>
          <span>{{ displayValue(values[f.key]) }}</span>
        </div>
      </div>
      <div class="acu-msform__actions">
        <button class="acu-btn" @click="prev">上一步</button>
        <button class="acu-btn acu-btn--primary" :disabled="disabled" @click="confirmSubmit">确认提交</button>
      </div>
    </template>

    <!-- 当前步骤表单 -->
    <template v-else>
      <div v-if="step.description" class="acu-msform__desc">{{ step.description }}</div>
      <FormFieldInput
        v-for="field in step.fields"
        :key="field.key"
        v-model="values[field.key]"
        :field="field"
        :error="errors[field.key]"
        :disabled="disabled"
      />
      <div class="acu-msform__actions">
        <button v-if="current > 0" class="acu-btn" @click="prev">上一步</button>
        <button class="acu-btn acu-btn--primary" :disabled="disabled" @click="next">
          {{ isLast && !schema.confirmBeforeSubmit ? '提交' : '下一步' }}
        </button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.acu-msform {
  border: 1px solid var(--acu-border, #e3e5ec);
  border-radius: 10px;
  padding: 16px;
  background: var(--acu-bg, #fff);
  max-width: 520px;
  margin: 0.5em 0;
}
.acu-msform__title { font-weight: 600; font-size: 14px; margin-bottom: 10px; }
.acu-msform__desc { font-size: 12px; color: var(--acu-text-secondary, #777); margin-bottom: 12px; }
.acu-msform__steps { display: flex; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
.acu-msform__step { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--acu-text-secondary, #999); }
.acu-msform__step-dot {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #e3e5ec;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
}
.acu-msform__step.active { color: var(--acu-primary, #4f6ef7); font-weight: 600; }
.acu-msform__step.active .acu-msform__step-dot { background: var(--acu-primary, #4f6ef7); color: #fff; }
.acu-msform__step.done .acu-msform__step-dot { background: #18794e; color: #fff; }
.acu-msform__confirm-group { margin-bottom: 12px; }
.acu-msform__confirm-title { font-size: 13px; font-weight: 600; margin-bottom: 6px; }
.acu-msform__confirm-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  padding: 4px 0;
  border-bottom: 1px dashed var(--acu-border, #eee);
}
.acu-msform__confirm-label { color: var(--acu-text-secondary, #777); }
.acu-msform__submitted { color: #18794e; font-size: 13px; }
.acu-msform__actions { display: flex; gap: 8px; margin-top: 8px; }
.acu-btn {
  padding: 6px 16px;
  border-radius: 6px;
  border: 1px solid var(--acu-border, #d9dbe3);
  background: var(--acu-bg, #fff);
  cursor: pointer;
  font-size: 13px;
}
.acu-btn--primary { background: var(--acu-primary, #4f6ef7); border-color: var(--acu-primary, #4f6ef7); color: #fff; }
.acu-btn:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
