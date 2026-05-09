<script setup lang="ts">
import type { OrderStatus } from '~/types/api';

const props = defineProps<{ status: OrderStatus }>();

const styles: Record<OrderStatus, string> = {
  PENDING: 'bg-neutral-100 text-neutral-700',
  CONFIRMED: 'bg-blue-50 text-blue-700',
  PREPARING: 'bg-amber-50 text-amber-700',
  OUT_FOR_DELIVERY: 'bg-indigo-50 text-indigo-700',
  DELIVERED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-rose-50 text-rose-700',
};

const labels: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  OUT_FOR_DELIVERY: 'Out for delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};
</script>

<template>
  <span
    class="badge"
    :class="styles[props.status]"
  >{{ labels[props.status] }}</span>
</template>
