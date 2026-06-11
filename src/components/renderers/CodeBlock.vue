<script setup lang="ts">
import { computed, ref } from 'vue'
import hljs from 'highlight.js'
import 'highlight.js/styles/github.css'

const props = defineProps<{ code: string; language?: string }>()

const copied = ref(false)

const highlighted = computed(() => {
  const lang = props.language && hljs.getLanguage(props.language) ? props.language : undefined
  return lang
    ? hljs.highlight(props.code, { language: lang }).value
    : hljs.highlightAuto(props.code).value
})

async function copy() {
  await navigator.clipboard.writeText(props.code)
  copied.value = true
  setTimeout(() => (copied.value = false), 1500)
}
</script>

<template>
  <div class="acu-codeblock">
    <div class="acu-codeblock__header">
      <span class="acu-codeblock__lang">{{ language || 'code' }}</span>
      <button class="acu-codeblock__copy" @click="copy">{{ copied ? '已复制' : '复制' }}</button>
    </div>
    <pre><code v-html="highlighted" /></pre>
  </div>
</template>

<style scoped>
.acu-codeblock {
  border: 1px solid var(--acu-border, #e3e5ec);
  border-radius: 8px;
  overflow: hidden;
  margin: 0.5em 0;
  background: #fafbfc;
}
.acu-codeblock__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 12px;
  background: var(--acu-bg-subtle, #f0f1f5);
  font-size: 12px;
  color: var(--acu-text-secondary, #666);
}
.acu-codeblock__copy {
  border: none;
  background: none;
  cursor: pointer;
  color: var(--acu-primary, #4f6ef7);
  font-size: 12px;
}
pre {
  margin: 0;
  padding: 12px;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.5;
}
</style>
