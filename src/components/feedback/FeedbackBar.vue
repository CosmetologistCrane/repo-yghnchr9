<script setup lang="ts">
import { ref } from 'vue'
import type { MessageFeedback } from '../../types'

defineProps<{ feedback?: MessageFeedback }>()
const emit = defineEmits<{ feedback: [f: MessageFeedback] }>()

const showCorrection = ref(false)
const correction = ref('')
const submitted = ref(false)

function submitCorrection() {
  if (!correction.value.trim()) return
  emit('feedback', { correction: correction.value })
  showCorrection.value = false
  submitted.value = true
}
</script>

<template>
  <div class="acu-feedback">
    <button
      class="acu-feedback__btn"
      :class="{ active: feedback?.rating === 'up' }"
      title="点赞"
      @click="emit('feedback', { rating: 'up' })"
    >👍</button>
    <button
      class="acu-feedback__btn"
      :class="{ active: feedback?.rating === 'down' }"
      title="点踩"
      @click="emit('feedback', { rating: 'down' })"
    >👎</button>
    <button class="acu-feedback__btn acu-feedback__btn--text" @click="showCorrection = !showCorrection">
      修正反馈
    </button>
    <span v-if="submitted || feedback?.correction" class="acu-feedback__done">已提交修正</span>

    <div v-if="showCorrection" class="acu-feedback__correction">
      <textarea v-model="correction" rows="2" placeholder="请输入正确答案或修改建议…" />
      <button class="acu-feedback__submit" @click="submitCorrection">提交</button>
    </div>
  </div>
</template>

<style scoped>
.acu-feedback { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-top: 6px; }
.acu-feedback__btn {
  border: none;
  background: none;
  cursor: pointer;
  font-size: 14px;
  padding: 2px 6px;
  border-radius: 4px;
  opacity: 0.55;
}
.acu-feedback__btn:hover { background: var(--acu-bg-subtle, #f0f1f5); opacity: 1; }
.acu-feedback__btn.active { opacity: 1; background: var(--acu-bg-subtle, #eef1fd); }
.acu-feedback__btn--text { font-size: 12px; color: var(--acu-text-secondary, #888); opacity: 1; }
.acu-feedback__done { font-size: 12px; color: #18794e; }
.acu-feedback__correction { display: flex; gap: 6px; width: 100%; margin-top: 4px; }
.acu-feedback__correction textarea {
  flex: 1;
  border: 1px solid var(--acu-border, #d9dbe3);
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 13px;
  font-family: inherit;
}
.acu-feedback__submit {
  border: 1px solid var(--acu-primary, #4f6ef7);
  background: var(--acu-primary, #4f6ef7);
  color: #fff;
  border-radius: 6px;
  padding: 0 14px;
  cursor: pointer;
  font-size: 12px;
}
</style>
