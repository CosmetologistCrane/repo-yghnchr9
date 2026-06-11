<script setup lang="ts">
import { ref } from 'vue'
import type { FileMeta, InputChannelConfig } from '../../types'
import FileCard from '../renderers/FileCard.vue'
import { useVoiceInput } from '../../composables/useVoiceInput'

const props = defineProps<{
  channels?: InputChannelConfig
  pendingFiles?: FileMeta[]
  isStreaming?: boolean
  transcribe?: (blob: Blob) => Promise<string>
  placeholder?: string
}>()
const emit = defineEmits<{
  send: [text: string]
  stop: []
  upload: [file: File]
  removeFile: [fileId: string]
}>()

const text = ref('')
const fileInput = ref<HTMLInputElement | null>(null)
const imageInput = ref<HTMLInputElement | null>(null)

const voice = useVoiceInput(async (blob) => (props.transcribe ? props.transcribe(blob) : ''))

const channelEnabled = (key: keyof InputChannelConfig) => props.channels?.[key] !== false

function send() {
  const value = text.value.trim()
  if (!value && !props.pendingFiles?.length) return
  if (props.isStreaming) return
  emit('send', value)
  text.value = ''
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault()
    send()
  }
}

function onFiles(e: Event) {
  const input = e.target as HTMLInputElement
  for (const f of input.files ?? []) emit('upload', f)
  input.value = ''
}

async function toggleVoice() {
  if (voice.isRecording.value) {
    const result = await voice.stop()
    if (result) text.value = text.value ? `${text.value} ${result}` : result
  } else {
    await voice.start()
  }
}
</script>

<template>
  <div class="acu-input">
    <div v-if="pendingFiles?.length" class="acu-input__files">
      <FileCard
        v-for="f in pendingFiles"
        :key="f.id"
        :file="f"
        removable
        @remove="(id) => emit('removeFile', id)"
      />
    </div>

    <div class="acu-input__box">
      <textarea
        v-if="channelEnabled('text')"
        v-model="text"
        class="acu-input__textarea"
        rows="1"
        :placeholder="placeholder ?? '输入消息，Enter 发送，Shift+Enter 换行'"
        @keydown="onKeydown"
      />
      <div v-else class="acu-input__disabled-hint">文本输入已禁用</div>

      <div class="acu-input__toolbar">
        <div class="acu-input__tools">
          <button
            v-if="channelEnabled('file')"
            class="acu-input__tool"
            title="上传文件"
            @click="fileInput?.click()"
          >📎</button>
          <button
            v-if="channelEnabled('image')"
            class="acu-input__tool"
            title="上传图片"
            @click="imageInput?.click()"
          >🖼️</button>
          <button
            v-if="channelEnabled('voice') && transcribe"
            class="acu-input__tool"
            :class="{ recording: voice.isRecording.value }"
            :title="voice.isRecording.value ? '停止录音' : '语音输入'"
            @click="toggleVoice"
          >{{ voice.isRecording.value ? '⏺️' : '🎤' }}</button>
          <span v-if="voice.isTranscribing.value" class="acu-input__hint">转写中…</span>
        </div>

        <button v-if="isStreaming" class="acu-input__stop" @click="emit('stop')">■ 停止</button>
        <button
          v-else
          class="acu-input__send"
          :disabled="!text.trim() && !pendingFiles?.length"
          @click="send"
        >发送</button>
      </div>
    </div>

    <input ref="fileInput" type="file" hidden multiple :accept="channels?.accept" @change="onFiles" />
    <input ref="imageInput" type="file" hidden multiple accept="image/*" @change="onFiles" />
  </div>
</template>

<style scoped>
.acu-input { padding: 8px 0; }
.acu-input__files { display: flex; flex-wrap: wrap; margin-bottom: 6px; }
.acu-input__box {
  border: 1px solid var(--acu-border, #d9dbe3);
  border-radius: 12px;
  background: var(--acu-bg, #fff);
  padding: 8px 12px;
}
.acu-input__box:focus-within { border-color: var(--acu-primary, #4f6ef7); }
.acu-input__textarea {
  width: 100%;
  border: none;
  outline: none;
  resize: none;
  font-size: 14px;
  font-family: inherit;
  min-height: 40px;
  max-height: 160px;
  background: transparent;
}
.acu-input__disabled-hint { color: var(--acu-text-secondary, #aaa); font-size: 13px; padding: 10px 0; }
.acu-input__toolbar { display: flex; justify-content: space-between; align-items: center; }
.acu-input__tools { display: flex; gap: 4px; align-items: center; }
.acu-input__tool {
  border: none;
  background: none;
  cursor: pointer;
  font-size: 16px;
  padding: 4px;
  border-radius: 6px;
}
.acu-input__tool:hover { background: var(--acu-bg-subtle, #f0f1f5); }
.acu-input__tool.recording { background: #fdecec; }
.acu-input__hint { font-size: 12px; color: var(--acu-text-secondary, #888); }
.acu-input__send {
  background: var(--acu-primary, #4f6ef7);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 6px 18px;
  font-size: 13px;
  cursor: pointer;
}
.acu-input__send:disabled { opacity: 0.5; cursor: not-allowed; }
.acu-input__stop {
  background: #fff;
  color: #e5484d;
  border: 1px solid #e5484d;
  border-radius: 8px;
  padding: 6px 18px;
  font-size: 13px;
  cursor: pointer;
}
</style>
