<script setup lang="ts">
import type { FormField } from '../../types'

defineProps<{ field: FormField; error?: string; disabled?: boolean }>()
const model = defineModel<unknown>()
</script>

<template>
  <div class="acu-field">
    <label class="acu-field__label">
      {{ field.label }}<span v-if="field.required" class="acu-field__required">*</span>
    </label>

    <input
      v-if="field.type === 'input'"
      class="acu-field__control"
      :value="(model as string) ?? ''"
      :placeholder="field.placeholder"
      :disabled="disabled"
      @input="model = ($event.target as HTMLInputElement).value"
    />
    <textarea
      v-else-if="field.type === 'textarea'"
      class="acu-field__control"
      rows="3"
      :value="(model as string) ?? ''"
      :placeholder="field.placeholder"
      :disabled="disabled"
      @input="model = ($event.target as HTMLTextAreaElement).value"
    />
    <input
      v-else-if="field.type === 'number'"
      type="number"
      class="acu-field__control"
      :value="(model as number) ?? ''"
      :min="field.min"
      :max="field.max"
      :disabled="disabled"
      @input="model = ($event.target as HTMLInputElement).valueAsNumber"
    />
    <input
      v-else-if="field.type === 'date'"
      type="date"
      class="acu-field__control"
      :value="(model as string) ?? ''"
      :disabled="disabled"
      @input="model = ($event.target as HTMLInputElement).value"
    />
    <select
      v-else-if="field.type === 'select'"
      class="acu-field__control"
      :value="model as string"
      :disabled="disabled"
      @change="model = ($event.target as HTMLSelectElement).value"
    >
      <option value="" disabled>{{ field.placeholder ?? '请选择' }}</option>
      <option v-for="opt in field.options" :key="String(opt.value)" :value="opt.value">{{ opt.label }}</option>
    </select>
    <div v-else-if="field.type === 'radio'" class="acu-field__group">
      <label v-for="opt in field.options" :key="String(opt.value)" class="acu-field__option">
        <input type="radio" :checked="model === opt.value" :disabled="disabled" @change="model = opt.value" />
        {{ opt.label }}
      </label>
    </div>
    <div v-else-if="field.type === 'checkbox'" class="acu-field__group">
      <label v-for="opt in field.options" :key="String(opt.value)" class="acu-field__option">
        <input
          type="checkbox"
          :checked="Array.isArray(model) && (model as unknown[]).includes(opt.value)"
          :disabled="disabled"
          @change="(e) => {
            const arr = Array.isArray(model) ? [...(model as unknown[])] : []
            if ((e.target as HTMLInputElement).checked) arr.push(opt.value)
            else arr.splice(arr.indexOf(opt.value), 1)
            model = arr
          }"
        />
        {{ opt.label }}
      </label>
    </div>
    <label v-else-if="field.type === 'switch'" class="acu-field__switch">
      <input
        type="checkbox"
        :checked="Boolean(model)"
        :disabled="disabled"
        @change="model = ($event.target as HTMLInputElement).checked"
      />
      <span class="acu-field__switch-track" />
    </label>

    <div v-if="error" class="acu-field__error">{{ error }}</div>
  </div>
</template>

<style scoped>
.acu-field { margin-bottom: 12px; }
.acu-field__label { display: block; font-size: 13px; margin-bottom: 4px; font-weight: 500; }
.acu-field__required { color: #e5484d; margin-left: 2px; }
.acu-field__control {
  width: 100%;
  box-sizing: border-box;
  padding: 7px 10px;
  border: 1px solid var(--acu-border, #d9dbe3);
  border-radius: 6px;
  font-size: 13px;
  font-family: inherit;
  background: var(--acu-bg, #fff);
}
.acu-field__control:focus {
  outline: none;
  border-color: var(--acu-primary, #4f6ef7);
}
.acu-field__group { display: flex; flex-wrap: wrap; gap: 10px; }
.acu-field__option { font-size: 13px; display: inline-flex; align-items: center; gap: 4px; }
.acu-field__switch { position: relative; display: inline-block; }
.acu-field__switch input { position: absolute; opacity: 0; }
.acu-field__switch-track {
  display: inline-block;
  width: 36px;
  height: 20px;
  border-radius: 10px;
  background: #ccc;
  position: relative;
  transition: background 0.2s;
  cursor: pointer;
}
.acu-field__switch-track::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: left 0.2s;
}
.acu-field__switch input:checked + .acu-field__switch-track { background: var(--acu-primary, #4f6ef7); }
.acu-field__switch input:checked + .acu-field__switch-track::after { left: 18px; }
.acu-field__error { color: #e5484d; font-size: 12px; margin-top: 3px; }
</style>
