<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import type { ChartData } from '../../types'

const props = defineProps<{ data: ChartData }>()

const el = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

function render() {
  if (!el.value) return
  if (!chart) chart = echarts.init(el.value)
  chart.setOption(props.data.option as echarts.EChartsOption, true)
}

const resize = () => chart?.resize()

onMounted(() => {
  render()
  window.addEventListener('resize', resize)
})

watch(() => props.data.option, render, { deep: true })

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div ref="el" class="acu-chart" :style="{ height: `${data.height ?? 300}px` }" />
</template>

<style scoped>
.acu-chart {
  width: 100%;
  margin: 0.5em 0;
  border: 1px solid var(--acu-border, #e3e5ec);
  border-radius: 8px;
}
</style>
