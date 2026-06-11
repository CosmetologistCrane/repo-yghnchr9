<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ChatSession } from '../../types'

const props = defineProps<{ sessions: ChatSession[]; currentId?: string }>()
const emit = defineEmits<{
  select: [sessionId: string]
  create: []
  delete: [sessionId: string]
  rename: [sessionId: string, title: string]
}>()

const keyword = ref('')
const editingId = ref<string | null>(null)
const editTitle = ref('')

const filtered = computed(() =>
  props.sessions.filter((s) => s.title.toLowerCase().includes(keyword.value.toLowerCase())),
)

function startEdit(s: ChatSession) {
  editingId.value = s.id
  editTitle.value = s.title
}

function commitEdit() {
  if (editingId.value && editTitle.value.trim()) {
    emit('rename', editingId.value, editTitle.value.trim())
  }
  editingId.value = null
}
</script>

<template>
  <aside class="acu-sidebar">
    <button class="acu-sidebar__new" @click="$emit('create')">＋ 新建会话</button>
    <input v-model="keyword" class="acu-sidebar__search" placeholder="搜索会话…" />
    <ul class="acu-sidebar__list">
      <li
        v-for="s in filtered"
        :key="s.id"
        class="acu-sidebar__item"
        :class="{ active: s.id === currentId }"
        @click="$emit('select', s.id)"
      >
        <input
          v-if="editingId === s.id"
          v-model="editTitle"
          class="acu-sidebar__edit"
          @click.stop
          @keydown.enter="commitEdit"
          @blur="commitEdit"
        />
        <span v-else class="acu-sidebar__title" :title="s.title">{{ s.title }}</span>
        <span class="acu-sidebar__ops" @click.stop>
          <button title="重命名" @click="startEdit(s)">✎</button>
          <button title="删除" @click="$emit('delete', s.id)">🗑</button>
        </span>
      </li>
      <li v-if="!filtered.length" class="acu-sidebar__empty">暂无会话</li>
    </ul>
  </aside>
</template>

<style scoped>
.acu-sidebar {
  width: 220px;
  border-right: 1px solid var(--acu-border, #e8eaf0);
  display: flex;
  flex-direction: column;
  padding: 12px;
  background: var(--acu-bg-subtle, #fafbfd);
  box-sizing: border-box;
}
.acu-sidebar__new {
  background: var(--acu-primary, #4f6ef7);
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 8px;
  cursor: pointer;
  font-size: 13px;
  margin-bottom: 10px;
}
.acu-sidebar__search {
  border: 1px solid var(--acu-border, #d9dbe3);
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 12px;
  margin-bottom: 10px;
}
.acu-sidebar__list { list-style: none; margin: 0; padding: 0; overflow-y: auto; flex: 1; }
.acu-sidebar__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  gap: 4px;
}
.acu-sidebar__item:hover { background: #eef0f6; }
.acu-sidebar__item.active { background: #e6ebfd; color: var(--acu-primary, #4f6ef7); }
.acu-sidebar__title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; }
.acu-sidebar__edit { width: 100%; font-size: 13px; border: 1px solid var(--acu-primary, #4f6ef7); border-radius: 4px; padding: 2px 6px; }
.acu-sidebar__ops { display: none; gap: 2px; }
.acu-sidebar__item:hover .acu-sidebar__ops { display: inline-flex; }
.acu-sidebar__ops button { border: none; background: none; cursor: pointer; font-size: 12px; opacity: 0.7; }
.acu-sidebar__empty { color: var(--acu-text-secondary, #aaa); font-size: 12px; text-align: center; padding: 20px 0; }
</style>
