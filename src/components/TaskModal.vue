<template>
  <transition name="fade">
    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div class="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold">新增保单记录</h2>
          <button @click="close" class="text-gray-500 hover:text-gray-900">×</button>
        </div>

        <form @submit.prevent="submitInsurance" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">被保险人</label>
            <input
              v-model="form.insuredPerson"
              type="text"
              class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-200"
              placeholder="请输入被保险人姓名"
              required
            />
          </div>

          <div class="grid gap-4 md:grid-cols-2">
            <div>
              <label class="block text-sm font-medium text-gray-700">年保费（元）</label>
              <input
                v-model.number="form.annualPremium"
                type="number"
                min="0"
                class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-200"
                placeholder="例如 5200"
                required
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">交费年限</label>
              <input
                v-model.number="form.paymentYears"
                type="number"
                min="1"
                class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-200"
                placeholder="例如 5"
                required
              />
            </div>
          </div>

          <div class="grid gap-4 md:grid-cols-2">
            <div>
              <label class="block text-sm font-medium text-gray-700">已缴次数</label>
              <input
                v-model.number="form.paymentCount"
                type="number"
                min="0"
                class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-200"
                placeholder="例如 3"
                required
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">保单状态</label>
              <select
                v-model="form.status"
                class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-200"
              >
                <option value="active">有效</option>
                <option value="paid-off">已缴满</option>
                <option value="lapsed">失效</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">备注</label>
            <textarea
              v-model="form.notes"
              rows="3"
              class="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-200"
              placeholder="可选，填写保单说明或备注"
            ></textarea>
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button type="button" @click="close" class="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50">
              取消
            </button>
            <button type="submit" class="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
              添加保单
            </button>
          </div>
        </form>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { defineProps, defineEmits, reactive } from 'vue'

type InsuranceModalPayload = {
  insuredPerson: string
  annualPremium: number
  paymentYears: number
  paymentCount: number
  status: 'active' | 'paid-off' | 'lapsed'
  notes?: string
}

const props = defineProps<{ show: boolean }>()
const emit = defineEmits<{
  (event: 'close'): void
  (event: 'submit', payload: InsuranceModalPayload): void
}>()

const form = reactive<InsuranceModalPayload>({
  insuredPerson: '',
  annualPremium: 0,
  paymentYears: 1,
  paymentCount: 0,
  status: 'active',
  notes: '',
})

function resetForm() {
  form.insuredPerson = ''
  form.annualPremium = 0
  form.paymentYears = 1
  form.paymentCount = 0
  form.status = 'active'
  form.notes = ''
}

function close() {
  resetForm()
  emit('close')
}

function submitInsurance() {
  if (!form.insuredPerson.trim() || form.annualPremium <= 0 || form.paymentYears <= 0) return
  emit('submit', {
    insuredPerson: form.insuredPerson.trim(),
    annualPremium: form.annualPremium,
    paymentYears: form.paymentYears,
    paymentCount: form.paymentCount,
    status: form.status,
    notes: form.notes?.trim() || undefined,
  })
  resetForm()
}
</script>
