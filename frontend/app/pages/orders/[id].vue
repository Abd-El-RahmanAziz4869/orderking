<script setup lang="ts">
import type { Order } from '~/types/api';

const route = useRoute();
const api = useApi();
const { formatPrice, formatDateTime } = useFormatters();

const orderId = computed(() => route.params.id as string);

useHead({ title: `Order ${orderId.value.slice(0, 8)} — OrderKing` });

const { data: order, error } = await useAsyncData<Order>(
  () => `order-${orderId.value}`,
  () => api.getOrder(orderId.value),
);
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
    <div
      v-if="error"
      class="card p-8 text-center"
    >
      <p class="text-neutral-700">
        We couldn't find that order.
      </p>
      <NuxtLink
        to="/"
        class="btn-primary mt-4 inline-flex"
      >
        Back to menu
      </NuxtLink>
    </div>

    <div
      v-else-if="order"
      class="space-y-8"
    >
      <div class="text-center">
        <div
          class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-600"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="h-7 w-7"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 class="mt-4 text-2xl font-bold text-neutral-900 sm:text-3xl">
          Thanks, {{ order.customerName.split(' ')[0] }}!
        </h1>
        <p class="mt-1 text-neutral-600">
          Your order has been placed and confirmed.
        </p>
        <p class="mt-2 text-sm text-neutral-500">
          Order ID: <span class="font-mono">{{ order.id }}</span>
        </p>
      </div>

      <div class="card p-6">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="font-semibold">
            Order summary
          </h2>
          <OrderStatusBadge :status="order.status" />
        </div>

        <ul class="divide-y divide-neutral-200">
          <li
            v-for="item in order.items"
            :key="item.id"
            class="flex items-center justify-between gap-3 py-3 text-sm"
          >
            <div class="flex min-w-0 items-center gap-3">
              <span class="font-medium text-neutral-700">{{ item.quantity }}×</span>
              <span class="truncate">{{ item.nameSnapshot }}</span>
            </div>
            <span class="font-semibold text-neutral-900">
              {{ formatPrice(item.unitPriceCents * item.quantity) }}
            </span>
          </li>
        </ul>

        <div
          class="mt-4 flex justify-between border-t border-neutral-200 pt-4 text-base font-semibold"
        >
          <span>Total paid</span>
          <span>{{ formatPrice(order.totalCents) }}</span>
        </div>
      </div>

      <div class="card grid gap-4 p-6 sm:grid-cols-2">
        <div>
          <p class="text-xs uppercase tracking-wide text-neutral-500">
            Restaurant
          </p>
          <p class="mt-1 font-medium">
            {{ order.restaurant?.name }}
          </p>
          <p class="text-sm text-neutral-500">
            {{ order.restaurant?.address }}
          </p>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wide text-neutral-500">
            Deliver to
          </p>
          <p class="mt-1 font-medium">
            {{ order.address }}
          </p>
          <p class="text-sm text-neutral-500">
            {{ order.customerPhone }}
          </p>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wide text-neutral-500">
            Placed at
          </p>
          <p class="mt-1 font-medium">
            {{ formatDateTime(order.createdAt) }}
          </p>
        </div>
        <div>
          <p class="text-xs uppercase tracking-wide text-neutral-500">
            Payment ref
          </p>
          <p class="mt-1 font-mono text-sm">
            {{ order.paymentRef }}
          </p>
        </div>
      </div>

      <div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <NuxtLink
          :to="`/orders/${order.id}/track`"
          class="btn-primary"
        >
          Track this order
        </NuxtLink>
        <NuxtLink
          to="/"
          class="btn-secondary"
        >
          Order something else
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
