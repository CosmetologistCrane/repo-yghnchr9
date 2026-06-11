<script setup lang="ts">
import type { QuickAction } from '../../types'

const model = defineModel<QuickAction[]>({ required: true })

function add() {
  model.value = [...model.value, {
    id: `qa_${Date.now()}`, label: '', prompt: '', order: model.value.length,
  }]
}

function remove(id: string) {
  model.value = model.value.filter((a) => a.id !== id).map((a, i) => ({ ...a, order: i }))
}

function move(index: number, delta: number) {
  const target = index + delta
  if (target < 0 || target >= model.value.length) return
  const arr = [...model.value]
  ;[arr[index], arr[target]] = [arr[target], arr[index]]
  model.value = arr.map((a, i) => ({ ...a, order: i }))
}
</script>

<template>
  <div class="acu-cfg">
    <div v-for="(action, i) in model" :key="action.id" class="acu-cfg__list-item">
      <input v-model="action.label" placeholder="按钮文案" style="width: 130px" />
      <input v-model="action.prompt" placeholder="点击后发送的消息" style="flex: 1" />
      <button class="acu-cfg__btn" :disabled="i === 0" @click="move(i, -1)">↑</button>
      <button class="acu-cfg__btn" :disabled="i === model.length - 1" @click="move(i, 1)">↓</button>
      <button class="acu-cfg__btn" @click="remove(action.id)">删除</button>
    </div>
    <button class="acu-cfg__btn acu-cfg__btn--primary" @click="add">＋ 添加快捷指令</button>
  </div>
</template>

<style scoped src="./config.css"></style>
