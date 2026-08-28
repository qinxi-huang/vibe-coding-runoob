<template>
  <div class="space-y-4">
    <div class="flex flex-wrap gap-2">
      <button
        v-for="option in filterOptions"
        :key="option.value"
        type="button"
        @click="selectedFilter = option.value"
        :class="[
          'px-3 py-1 rounded-full text-sm font-medium border transition',
          selectedFilter === option.value
            ? 'bg-indigo-600 text-white border-indigo-600'
            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
        ]"
      >
        {{ option.label }}
      </button>
    </div>

    <div v-if="filteredRecords.length === 0" class="border rounded-lg p-8 text-center text-gray-500 bg-gray-50">
      暂无保单记录，点击“新增保单”开始添加。
    </div>

    <div class="space-y-3" v-else>
      <InsuranceCard
        v-for="record in sortedRecords"
        :key="record.id ?? record.insuredPerson"
        :record="record"
        @toggle="$emit('toggle', $event)"
        @delete="$emit('delete', $event)"
      />
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, PropType } from 'vue'
import InsuranceCard, { InsuranceRecord } from './TaskCard.vue'

export default defineComponent({
  name: 'InsuranceList',
  components: { InsuranceCard },
  props: {
    records: {
      type: Array as PropType<InsuranceRecord[]>,
      default: () => [],
    },
  },
  emits: ['toggle', 'delete'],
  setup(props) {
    const selectedFilter = ref<'all' | 'active' | 'paid-off' | 'lapsed'>('all')

    const filterOptions = [
      { label: '全部', value: 'all' },
      { label: '有效', value: 'active' },
      { label: '已缴满', value: 'paid-off' },
      { label: '失效', value: 'lapsed' },
    ]

    const filteredRecords = computed(() => {
      return props.records.filter((record) => {
        switch (selectedFilter.value) {
          case 'active':
            return record.status === 'active'
          case 'paid-off':
            return record.status === 'paid-off'
          case 'lapsed':
            return record.status === 'lapsed'
          default:
            return true
        }
      })
    })

    const sortedRecords = computed(() => {
      return [...filteredRecords.value].sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0
        return bTime - aTime
      })
    })

    return { selectedFilter, filterOptions, filteredRecords, sortedRecords }
  },
})
</script>
