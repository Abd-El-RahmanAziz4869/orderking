<script setup lang="ts">
const cart = useCart();
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="sticky top-0 z-30 border-b border-neutral-200 bg-white/80 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <NuxtLink
          to="/"
          class="flex items-center gap-2"
        >
          <span
            class="grid h-9 w-9 place-items-center rounded-lg bg-brand-600 text-white font-bold"
          >OK</span>
          <span class="text-lg font-semibold tracking-tight">OrderKing</span>
        </NuxtLink>

        <nav class="hidden items-center gap-6 text-sm font-medium text-neutral-600 sm:flex">
          <NuxtLink
            to="/"
            class="hover:text-neutral-900"
            active-class="text-neutral-900"
          >
            Menu
          </NuxtLink>
        </nav>

        <NuxtLink
          to="/cart"
          class="relative inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium hover:bg-neutral-50"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="h-4 w-4"
          >
            <path d="M6 6h15l-1.5 9h-13z" />
            <path d="M6 6L5 3H2" />
            <circle
              cx="9"
              cy="20"
              r="1.5"
            />
            <circle
              cx="18"
              cy="20"
              r="1.5"
            />
          </svg>
          Cart
          <span
            v-if="cart.itemCount.value > 0"
            class="grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-brand-600 px-1 text-[11px] font-semibold text-white"
          >{{ cart.itemCount.value }}</span>
        </NuxtLink>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-neutral-200 bg-white">
      <div
        class="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-neutral-500 sm:px-6"
      >
        © {{ new Date().getFullYear() }} OrderKing. Mock payments — for demo purposes only.
      </div>
    </footer>
  </div>
</template>
