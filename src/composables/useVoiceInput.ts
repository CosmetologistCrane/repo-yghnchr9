import { ref, shallowRef } from 'vue'

/** 语音录制 + 转写。转写由调用方传入(对接 ASR 服务)。 */
export function useVoiceInput(transcribe: (blob: Blob) => Promise<string>) {
  const isRecording = ref(false)
  const isTranscribing = ref(false)
  const error = ref<string | null>(null)
  const recorder = shallowRef<MediaRecorder | null>(null)
  const chunks: Blob[] = []

  async function start() {
    error.value = null
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      chunks.length = 0
      const r = new MediaRecorder(stream)
      r.ondataavailable = (e) => chunks.push(e.data)
      r.start()
      recorder.value = r
      isRecording.value = true
    } catch (e) {
      error.value = e instanceof Error ? e.message : '无法访问麦克风'
    }
  }

  function stop(): Promise<string> {
    return new Promise((resolve) => {
      const r = recorder.value
      if (!r) return resolve('')
      r.onstop = async () => {
        r.stream.getTracks().forEach((t) => t.stop())
        isRecording.value = false
        isTranscribing.value = true
        try {
          const text = await transcribe(new Blob(chunks, { type: 'audio/webm' }))
          resolve(text)
        } catch (e) {
          error.value = e instanceof Error ? e.message : '转写失败'
          resolve('')
        } finally {
          isTranscribing.value = false
        }
      }
      r.stop()
    })
  }

  return { isRecording, isTranscribing, error, start, stop }
}
