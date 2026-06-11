<script setup lang="ts">
import { computed, ref } from 'vue'
import type { TableData } from '../../types'

const props = defineProps<{ data: TableData }>()

const sortKey = ref<string | null>(null)
const sortAsc = ref(true)

const sortedRows = computed(() => {
  if (!sortKey.value) return props.data.rows
  const key = sortKey.value
  return [...props.data.rows].sort((a, b) => {
    const av = a[key], bv = b[key]
    const cmp = typeof av === 'number' && typeof bv === 'number'
      ? av - bv
      : String(av ?? '').localeCompare(String(bv ?? ''), 'zh')
    return sortAsc.value ? cmp : -cmp
  })
})

function toggleSort(key: string, sortable?: boolean) {
  if (!sortable) return
  if (sortKey.value === key) sortAsc.value = !sortAsc.value
  else { sortKey.value = key; sortAsc.value = true }
}
</script>

<template>
  <div class="acu-table">
    <table>
      <thead>
        <tr>
          <th
            v-for="col in data.columns"
            :key="col.key"
            :class="{ sortable: col.sortable }"
            @click="toggleSort(col.key, col.sortable)"
          >
            {{ col.title }}
            <span v-if="col.sortable" class="acu-table__sort">
              {{ sortKey === col.key ? (sortAsc ? '▲' : '▼') : '⇅' }}
            </span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, i) in sortedRows" :key="i">
          <td v-for="col in data.columns" :key="col.key">{{ row[col.key] }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.acu-table {
  overflow-x: auto;
  margin: 0.5em 0;
  border: 1px solid var(--acu-border, #e3e5ec);
  border-radius: 8px;
}
table { border-collapse: collapse; width: 100%; font-size: 13px; }
th, td {
  padding: 8px 12px;
  border-bottom: 1px solid var(--acu-border, #e3e5ec);
  text-align: left;
  white-space: nowrap;
}
th { background: var(--acu-bg-subtle, #f5f6fa); font-weight: 600; }
th.sortable { cursor: pointer; user-select: none; }
.acu-table__sort { font-size: 10px; color: var(--acu-text-secondary, #999); margin-left: 2px; }
tbody tr:last-child td { border-bottom: none; }
</style>
