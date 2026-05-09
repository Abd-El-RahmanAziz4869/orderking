<script setup lang="ts">
import type { MenuItem } from '~/types/api';

const props = defineProps<{ item: MenuItem; restaurantName?: string }>();
const emit = defineEmits<{ (e: 'add', item: MenuItem): void }>();

const { formatPrice } = useFormatters();
const justAdded = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

function add() {
  emit('add', props.item);
  justAdded.value = true;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => (justAdded.value = false), 900);
}

onScopeDispose(() => timer && clearTimeout(timer));
</script>

<template>
  <article class="card flex flex-col overflow-hidden transition hover:shadow-lg">
    <div class="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
      <img
        v-if="props.item.imageUrl"
        :src="props.item.imageUrl"
        :alt="props.item.name"
        loading="lazy"
        class="h-full w-full object-cover transition group-hover:scale-105"
      >
      <div
        v-else
        class="grid h-full w-full place-items-center text-neutral-400"
      >
        <span class="text-sm">No image</span>
      </div>
    </div>

    <div class="flex flex-1 flex-col p-4">
      <div class="flex items-start justify-between gap-2">
        <h3 class="text-base font-semibold text-neutral-900">
          {{ props.item.name }}
        </h3>
        <span class="text-base font-semibold text-brand-700">
          {{ formatPrice(props.item.priceCents) }}
        </span>
      </div>
      <p class="mt-1 line-clamp-2 text-sm text-neutral-600">
        {{ props.item.description || '\u00A0' }}
      </p>

      <div class="mt-3 flex items-center gap-2">
        <span class="badge bg-neutral-100 text-neutral-700">{{ props.item.category }}</span>
        <span
          v-if="props.restaurantName || props.item.restaurant?.name"
          class="badge bg-brand-50 text-brand-700"
        >{{ props.restaurantName ?? props.item.restaurant?.name }}</span>
      </div>

      <div class="mt-auto pt-4">
        <button
          type="button"
          class="btn-primary w-full"
          :class="{ '!bg-emerald-600 !hover:bg-emerald-600': justAdded }"
          @click="add"
        >
          {{ justAdded ? 'Added!' : 'Add to cart' }}
        </button>
      </div>
    </div>
  </article>
</template>
