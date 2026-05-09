<script setup lang="ts">
import type { OrderStatus } from '~/types/api';

const props = defineProps<{ status: OrderStatus }>();

const steps: { key: OrderStatus; label: string }[] = [
  { key: 'CONFIRMED', label: 'Confirmed' },
  { key: 'PREPARING', label: 'Preparing' },
  { key: 'OUT_FOR_DELIVERY', label: 'On the way' },
  { key: 'DELIVERED', label: 'Delivered' },
];

const order: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

const currentIndex = computed(() => {
  if (props.status === 'CANCELLED') return -1;
  return order.indexOf(props.status);
});
</script>

<template>
  <div
    v-if="props.status === 'CANCELLED'"
    class="rounded-lg bg-rose-50 p-4 text-rose-700"
  >
    This order was cancelled.
  </div>

  <ol
    v-else
    class="flex w-full items-center"
  >
    <li
      v-for="(step, i) in steps"
      :key="step.key"
      class="flex flex-1 items-center"
      :class="{ 'flex-none': i === steps.length - 1 }"
    >
      <div class="flex flex-col items-center">
        <div
          class="grid h-8 w-8 place-items-center rounded-full border-2 text-sm font-semibold"
          :class="
            currentIndex >= order.indexOf(step.key)
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-neutral-300 bg-white text-neutral-400'
          "
        >
          {{ i + 1 }}
        </div>
        <span
          class="mt-2 hidden text-xs font-medium sm:block"
          :class="
            currentIndex >= order.indexOf(step.key) ? 'text-neutral-900' : 'text-neutral-500'
          "
        >{{ step.label }}</span>
      </div>
      <div
        v-if="i < steps.length - 1"
        class="mx-2 h-1 flex-1 rounded-full"
        :class="
          currentIndex > order.indexOf(step.key) ? 'bg-brand-600' : 'bg-neutral-200'
        "
      />
    </li>
  </ol>
</template>
