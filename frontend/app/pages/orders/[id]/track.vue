<script setup lang="ts">
import type { Order, OrderStatus } from '~/types/api';

const route = useRoute();
const api = useApi();
const { formatDateTime } = useFormatters();

const orderId = computed(() => route.params.id as string);

useHead({ title: `Tracking ${orderId.value.slice(0, 8)} — OrderKing` });

const { data: order, refresh } = await useAsyncData<Order>(
  () => `order-track-${orderId.value}`,
  () => api.getOrder(orderId.value),
);

const realtime = useOrderRealtime(orderId);

const liveStatus = computed<OrderStatus | null>(
  () => realtime.status.value ?? order.value?.status ?? null,
);

let pollTimer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  realtime.start(order.value ?? null);

  // Give the WebSocket ~3s to connect before falling back to polling.
  setTimeout(() => {
    if (realtime.isConnected.value) return;
    pollTimer = setInterval(async () => {
      const fresh = await api.getOrder(orderId.value);
      order.value = fresh;
    }, 8000);
  }, 3000);
});

onBeforeUnmount(() => {
  if (pollTimer) clearInterval(pollTimer);
});
</script>

<template>
  <section class="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
    <div
      v-if="order"
      class="space-y-8"
    >
      <div>
        <NuxtLink
          :to="`/orders/${order.id}`"
          class="text-sm text-neutral-500 hover:text-neutral-900"
        >
          ← Back to order
        </NuxtLink>
        <h1 class="mt-2 text-2xl font-bold text-neutral-900 sm:text-3xl">
          Order tracking
        </h1>
        <p class="mt-1 text-sm text-neutral-500">
          Order ID: <span class="font-mono">{{ order.id }}</span>
        </p>
      </div>

      <div class="card p-6">
        <div class="mb-6 flex items-center justify-between">
          <div>
            <p class="text-xs uppercase tracking-wide text-neutral-500">
              Current status
            </p>
            <p class="mt-1 text-lg font-semibold">
              <OrderStatusBadge
                v-if="liveStatus"
                :status="liveStatus"
              />
            </p>
          </div>
          <div class="flex items-center gap-2 text-xs text-neutral-500">
            <span
              class="inline-block h-2 w-2 rounded-full"
              :class="realtime.isConnected.value ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'"
            />
            <span v-if="realtime.isConnected.value">
              Live
              <span
                v-if="realtime.lastSource.value"
                class="text-neutral-400"
              >
                · {{ realtime.lastSource.value === 'broadcast' ? 'broadcast' : 'postgres' }}
              </span>
            </span>
            <span v-else>Polling</span>
          </div>
        </div>

        <OrderProgress
          v-if="liveStatus"
          :status="liveStatus"
        />
      </div>

      <div class="card p-6">
        <h2 class="mb-3 font-semibold">
          Delivery details
        </h2>
        <dl class="grid gap-3 sm:grid-cols-2 text-sm">
          <div>
            <dt class="text-neutral-500">
              Restaurant
            </dt>
            <dd class="font-medium">
              {{ order.restaurant?.name }}
            </dd>
          </div>
          <div>
            <dt class="text-neutral-500">
              Address
            </dt>
            <dd class="font-medium">
              {{ order.address }}
            </dd>
          </div>
          <div>
            <dt class="text-neutral-500">
              Customer
            </dt>
            <dd class="font-medium">
              {{ order.customerName }} · {{ order.customerPhone }}
            </dd>
          </div>
          <div>
            <dt class="text-neutral-500">
              Placed at
            </dt>
            <dd class="font-medium">
              {{ formatDateTime(order.createdAt) }}
            </dd>
          </div>
        </dl>
      </div>

      <button
        class="btn-secondary"
        @click="refresh()"
      >
        Refresh now
      </button>
    </div>
  </section>
</template>
