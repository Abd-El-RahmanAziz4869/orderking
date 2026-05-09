<script setup lang="ts">
const props = defineProps<{
  categories: string[];
  modelValue: string | null;
}>();

const emit = defineEmits<{ (e: 'update:modelValue', value: string | null): void }>();

function select(cat: string | null) {
  emit('update:modelValue', cat);
}
</script>

<template>
  <div class="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
    <div class="flex min-w-max items-center gap-2">
      <button
        type="button"
        class="rounded-full border px-4 py-1.5 text-sm font-medium transition"
        :class="
          props.modelValue === null
            ? 'border-brand-600 bg-brand-600 text-white'
            : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
        "
        @click="select(null)"
      >
        All
      </button>
      <button
        v-for="cat in props.categories"
        :key="cat"
        type="button"
        class="rounded-full border px-4 py-1.5 text-sm font-medium transition"
        :class="
          props.modelValue === cat
            ? 'border-brand-600 bg-brand-600 text-white'
            : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
        "
        @click="select(cat)"
      >
        {{ cat }}
      </button>
    </div>
  </div>
</template>
