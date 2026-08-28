<template>
  <div :class="[borderClass, 'bg-white rounded shadow p-4 flex items-start space-x-4 transform transition duration-150 hover:scale-[1.02]']">
    <input
      type="checkbox"
      class="mt-1 h-4 w-4 form-checkbox text-indigo-600"
      :checked="record.paidOff"
      @change="$emit('toggle', record)"
      aria-label="标记已缴满"
    />

    <div class="flex-1">
      <div class="flex justify-between items-start gap-3">
        <div>
          <h3 class="text-lg font-medium text-gray-900">{{ record.insuredPerson }}</h3>
          <p class="text-sm text-gray-500 mt-1">{{ record.notes || '暂无备注' }}</p>
        </div>
        <button @click="$emit('delete', record)" class="text-gray-400 hover:text-red-500 ml-2" aria-label="删除保单">×</button>
      </div>

      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <div class="rounded-2xl bg-gray-50 p-3 text-sm text-gray-600">
          <p>年保费：<span class="font-medium text-gray-900">¥{{ record.annualPremium.toLocaleString('zh-CN') }}</span></p>
          <p>交费年限：<span class="font-medium text-gray-900">{{ record.paymentYears }} 年</span></p>
        </div>
        <div class="rounded-2xl bg-gray-50 p-3 text-sm text-gray-600">
          <p>缴费次数：<span class="font-medium text-gray-900">{{ record.paymentCount }} 次</span></p>
          <p>已缴总额：<span class="font-medium text-gray-900">¥{{ paidTotal.toLocaleString('zh-CN') }}</span></p>
        </div>
      </div>

      <div class="mt-3 flex flex-wrap gap-2 text-xs text-gray-500">
        <span class="rounded-full bg-gray-100 px-2 py-1">状态：{{ statusLabel }}</span>
        <span class="rounded-full bg-gray-100 px-2 py-1">创建时间：{{ createdAtLabel }}</span>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, PropType } from 'vue'

export interface InsuranceRecord {
  id?: number | string
  insuredPerson: string
  annualPremium: number
  paymentYears: number
  paymentCount: number
  status?: 'active' | 'paid-off' | 'lapsed'
  paidOff?: boolean
  notes?: string
  createdAt?: string | Date
}

export default defineComponent({
  name: 'InsuranceCard',
  props: {
    record: {
      type: Object as PropType<InsuranceRecord>,
      required: true,
    },
  },
  emits: ['toggle', 'delete'],
  setup(props) {
    const borderClass = computed(() => {
      const base = 'border-l-4'
      switch (props.record.status) {
        case 'active':
          return `${base} border-indigo-500`
        case 'paid-off':
          return `${base} border-green-500`
        case 'lapsed':
          return `${base} border-red-500`
        default:
          return `${base} border-gray-200`
      }
    })

    const statusLabel = computed(() => {
      switch (props.record.status) {
        case 'active':
          return '有效'
        case 'paid-off':
          return '已缴满'
        case 'lapsed':
          return '失效'
        default:
          return '未知'
      }
    })

    const createdAtLabel = computed(() => {
      if (!props.record.createdAt) return '未知'
      const date = typeof props.record.createdAt === 'string' ? new Date(props.record.createdAt) : props.record.createdAt
      return date instanceof Date && !isNaN(date.getTime()) ? date.toLocaleDateString('zh-CN') : String(props.record.createdAt)
    })

    const paidTotal = computed(() => props.record.annualPremium * props.record.paymentCount)

    return { borderClass, statusLabel, createdAtLabel, paidTotal }
  },
})
</script>
