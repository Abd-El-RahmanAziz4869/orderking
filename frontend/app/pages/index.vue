<script setup lang="ts">
import type { MenuItem } from '~/types/api';

useHead({ title: 'Menu — OrderKing' });

const api = useApi();
const cart = useCart();

const selectedCategory = ref<string | null>(null);
const search = ref('');

const { data: items, pending, error, refresh } = await useAsyncData<MenuItem[]>(
  'menu-items',
  () => api.listMenuItems({ category: selectedCategory.value ?? undefined }),
  { watch: [selectedCategory], default: () => [] },
);

const { data: categories } = await useAsyncData<string[]>(
  'menu-categories',
  () => api.listCategories(),
  { default: () => [] },
);

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return items.value ?? [];
  return (items.value ?? []).filter(
    (i) =>
      i.name.toLowerCase().includes(q) ||
      i.description?.toLowerCase().includes(q) ||
      i.category.toLowerCase().includes(q),
  );
});

function addToCart(item: MenuItem) {
  cart.add(item, 1, item.restaurant?.name);
}
</script>

<template>
  <main>
    <section class="bg-gradient-to-b from-brand-50 to-transparent">
      <div class="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        <h1 class="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
          Hungry? You're in the right place.
        </h1>
        <p class="mt-2 max-w-2xl text-neutral-600">
          Order from your favorite local restaurants. Fresh meals, delivered fast.
        </p>

        <div class="mt-6 max-w-md">
          <label
            class="sr-only"
            for="search"
          >
            Search menu
          </label>
          <input
            id="search"
            v-model="search"
            type="search"
            placeholder="Search dishes, ingredients, or categories..."
            class="input"
          >
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div class="sticky top-[57px] z-20 -mx-4 border-b border-neutral-200 bg-neutral-50/95 py-3 backdrop-blur sm:mx-0">
        <div class="px-4 sm:px-0">
          <CategoryFilter
            v-if="categories && categories.length > 0"
            :categories="categories"
            :model-value="selectedCategory"
            @update:model-value="(v) => (selectedCategory = v)"
          />
        </div>
      </div>

      <div
        v-if="pending"
        class="grid gap-5 py-8 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div
          v-for="n in 6"
          :key="n"
          class="card animate-pulse overflow-hidden"
        >
          <div class="aspect-[4/3] bg-neutral-100" />
          <div class="space-y-2 p-4">
            <div class="h-4 w-2/3 rounded bg-neutral-100" />
            <div class="h-3 w-full rounded bg-neutral-100" />
            <div class="h-3 w-1/2 rounded bg-neutral-100" />
          </div>
        </div>
      </div>

      <div
        v-else-if="error"
        class="card mt-8 p-8 text-center"
      >
        <p class="text-neutral-700">
          Couldn't load the menu. Is the API running?
        </p>
        <button
          class="btn-secondary mt-4"
          @click="refresh()"
        >
          Try again
        </button>
      </div>

      <div
        v-else-if="filtered.length === 0"
        class="card mt-8 p-12 text-center"
      >
        <p class="text-neutral-600">
          No menu items match your filters.
        </p>
      </div>

      <div
        v-else
        class="grid gap-5 py-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <MenuItemCard
          v-for="item in filtered"
          :key="item.id"
          :item="item"
          @add="addToCart"
        />
      </div>
    </section>
  </main>
</template>