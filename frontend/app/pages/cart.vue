<script setup lang="ts">
import type { CreateOrderPayload } from '~/types/api';

useHead({ title: 'Cart — OrderKing' });

const cart = useCart();
const api = useApi();
const router = useRouter();
const { formatPrice } = useFormatters();

const form = reactive({
  customerName: '',
  customerPhone: '',
  address: '',
  notes: '',
});

const submitting = ref(false);
const errorMessage = ref<string | null>(null);

const deliveryFeeCents = computed(() => (cart.isEmpty.value ? 0 : 299));
const totalCents = computed(() => cart.subtotalCents.value + deliveryFeeCents.value);

async function submit() {
  if (cart.isEmpty.value || !cart.restaurantId.value) return;

  if (!form.customerName.trim() || !form.customerPhone.trim() || !form.address.trim()) {
    errorMessage.value = 'Please fill in your name, phone number, and address.';
    return;
  }

  errorMessage.value = null;
  submitting.value = true;

  const payload: CreateOrderPayload = {
    restaurantId: cart.restaurantId.value,
    customerName: form.customerName.trim(),
    customerPhone: form.customerPhone.trim(),
    address: form.address.trim(),
    notes: form.notes.trim() || undefined,
    items: cart.lines.value.map((l) => ({
      menuItemId: l.menuItemId,
      quantity: l.quantity,
    })),
  };

  try {
    const order = await api.createOrder(payload);
    cart.clear();
    await router.push(`/orders/${order.id}`);
  } catch (err) {
    const e = err as { data?: { message?: string | string[] }; message?: string };
    const msg = Array.isArray(e?.data?.message)
      ? e.data?.message?.join(', ')
      : e?.data?.message ?? e?.message ?? 'Could not place your order. Please try again.';
    errorMessage.value = msg ?? 'Could not place your order. Please try again.';
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
    <h1 class="text-2xl font-bold text-neutral-900 sm:text-3xl">
      Your cart
    </h1>
    <p
      v-if="cart.restaurantName.value"
      class="mt-1 text-sm text-neutral-600"
    >
      Ordering from <span class="font-semibold">{{ cart.restaurantName.value }}</span>
    </p>

    <div
      v-if="cart.isEmpty.value"
      class="card mt-8 p-12 text-center"
    >
      <p class="text-neutral-600">
        Your cart is empty.
      </p>
      <NuxtLink
        to="/"
        class="btn-primary mt-6 inline-flex"
      >
        Browse the menu
      </NuxtLink>
    </div>

    <div
      v-else
      class="mt-8 grid gap-8 lg:grid-cols-[2fr_1fr]"
    >
      <ul class="card divide-y divide-neutral-200">
        <li
          v-for="line in cart.lines.value"
          :key="line.menuItemId"
          class="flex items-center gap-4 p-4"
        >
          <img
            v-if="line.imageUrl"
            :src="line.imageUrl"
            :alt="line.name"
            class="h-16 w-16 flex-none rounded-lg object-cover"
          >
          <div
            v-else
            class="h-16 w-16 flex-none rounded-lg bg-neutral-100"
          />

          <div class="min-w-0 flex-1">
            <p class="truncate font-medium text-neutral-900">
              {{ line.name }}
            </p>
            <p class="text-sm text-neutral-500">
              {{ formatPrice(line.priceCents) }} each
            </p>
          </div>

          <div class="flex items-center gap-1">
            <button
              type="button"
              aria-label="Decrease quantity"
              class="btn-ghost h-8 w-8 !p-0 text-base"
              @click="cart.decrement(line.menuItemId)"
            >
              −
            </button>
            <span class="w-8 text-center text-sm font-semibold">{{ line.quantity }}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              class="btn-ghost h-8 w-8 !p-0 text-base"
              @click="cart.increment(line.menuItemId)"
            >
              +
            </button>
          </div>

          <div class="w-20 text-right font-semibold text-neutral-900">
            {{ formatPrice(line.priceCents * line.quantity) }}
          </div>

          <button
            type="button"
            aria-label="Remove item"
            class="text-neutral-400 hover:text-rose-600"
            @click="cart.remove(line.menuItemId)"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-5 w-5"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4h8v2" />
              <path d="M19 6l-1 14H6L5 6" />
            </svg>
          </button>
        </li>
      </ul>

      <form
        class="card space-y-4 p-5"
        @submit.prevent="submit"
      >
        <h2 class="text-lg font-semibold">
          Checkout
        </h2>

        <div>
          <label
            class="mb-1 block text-sm font-medium text-neutral-700"
            for="name"
          >
            Full name
          </label>
          <input
            id="name"
            v-model="form.customerName"
            type="text"
            class="input"
            required
          >
        </div>

        <div>
          <label
            class="mb-1 block text-sm font-medium text-neutral-700"
            for="phone"
          >
            Phone number
          </label>
          <input
            id="phone"
            v-model="form.customerPhone"
            type="tel"
            class="input"
            required
            inputmode="tel"
          >
        </div>

        <div>
          <label
            class="mb-1 block text-sm font-medium text-neutral-700"
            for="address"
          >
            Delivery address
          </label>
          <input
            id="address"
            v-model="form.address"
            type="text"
            class="input"
            required
          >
        </div>

        <div>
          <label
            class="mb-1 block text-sm font-medium text-neutral-700"
            for="notes"
          >
            Notes <span class="text-neutral-400">(optional)</span>
          </label>
          <textarea
            id="notes"
            v-model="form.notes"
            rows="2"
            class="input resize-none"
          />
        </div>

        <div class="space-y-1.5 border-t border-neutral-200 pt-4 text-sm">
          <div class="flex justify-between text-neutral-600">
            <span>Subtotal</span>
            <span>{{ formatPrice(cart.subtotalCents.value) }}</span>
          </div>
          <div class="flex justify-between text-neutral-600">
            <span>Delivery</span>
            <span>{{ formatPrice(deliveryFeeCents) }}</span>
          </div>
          <div class="flex justify-between border-t border-neutral-200 pt-2 text-base font-semibold text-neutral-900">
            <span>Total</span>
            <span>{{ formatPrice(totalCents) }}</span>
          </div>
        </div>

        <div
          v-if="errorMessage"
          class="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {{ errorMessage }}
        </div>

        <button
          type="submit"
          class="btn-primary w-full"
          :disabled="submitting"
        >
          <span v-if="submitting">Placing order...</span>
          <span v-else>Place order &middot; {{ formatPrice(totalCents) }}</span>
        </button>

        <p class="text-center text-xs text-neutral-400">
          Mock payment — no card required.
        </p>
      </form>
    </div>
  </section>
</template>
