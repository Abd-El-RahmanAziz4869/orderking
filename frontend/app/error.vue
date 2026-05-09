<script setup lang="ts">
const props = defineProps<{ error: { statusCode: number; message: string } }>();
const goHome = () => clearError({ redirect: '/' });
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-neutral-50 px-6">
    <div class="text-center max-w-md">
      <p class="text-sm font-semibold text-brand-600">
        Error {{ props.error.statusCode }}
      </p>
      <h1 class="mt-2 text-3xl font-bold text-neutral-900">
        Something went wrong
      </h1>
      <p class="mt-3 text-neutral-600">
        {{ props.error.message }}
      </p>
      <button
        class="btn-primary mt-6"
        @click="goHome"
      >
        Back to menu
      </button>
    </div>
  </div>
</template>
