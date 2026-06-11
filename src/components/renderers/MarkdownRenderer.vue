<script setup lang="ts">
import { computed } from 'vue'
import { marked } from 'marked'

const props = defineProps<{ content: string }>()

const html = computed(() => marked.parse(props.content ?? '', { async: false, breaks: true }) as string)
</script>

<template>
  <div class="acu-markdown" v-html="html" />
</template>

<style scoped>
.acu-markdown {
  line-height: 1.65;
  word-break: break-word;
}
.acu-markdown :deep(h1), .acu-markdown :deep(h2), .acu-markdown :deep(h3) {
  margin: 0.6em 0 0.4em;
}
.acu-markdown :deep(p) { margin: 0.4em 0; }
.acu-markdown :deep(ul), .acu-markdown :deep(ol) { padding-left: 1.4em; margin: 0.4em 0; }
.acu-markdown :deep(blockquote) {
  margin: 0.5em 0;
  padding: 0.3em 0.8em;
  border-left: 3px solid var(--acu-primary, #4f6ef7);
  background: var(--acu-bg-subtle, #f5f6fa);
  color: var(--acu-text-secondary, #555);
}
.acu-markdown :deep(code) {
  background: var(--acu-bg-subtle, #f5f6fa);
  padding: 0.1em 0.35em;
  border-radius: 4px;
  font-size: 0.9em;
}
.acu-markdown :deep(pre code) { background: none; padding: 0; }
.acu-markdown :deep(table) { border-collapse: collapse; margin: 0.5em 0; }
.acu-markdown :deep(th), .acu-markdown :deep(td) {
  border: 1px solid var(--acu-border, #e3e5ec);
  padding: 4px 10px;
}
</style>
