import type { MenuItem } from '~/types/api';

export interface CartLine {
  menuItemId: string;
  name: string;
  priceCents: number;
  imageUrl?: string | null;
  restaurantId: string;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  restaurantId: string | null;
  restaurantName: string | null;
}

const STORAGE_KEY = 'orderking.cart.v1';

const state = ref<CartState>({
  lines: [],
  restaurantId: null,
  restaurantName: null,
});
let hydrated = false;

function persist() {
  if (!import.meta.client) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value));
  } catch {
    /* storage may be unavailable (private mode) */
  }
}

function hydrate() {
  if (hydrated || !import.meta.client) return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CartState;
      if (parsed && Array.isArray(parsed.lines)) {
        state.value = parsed;
      }
    }
  } catch {
    /* ignore corrupt data */
  }
}

/**
 * Singleton cart composable. Persists to localStorage and supports
 * optimistic add/remove/update operations with a single restaurant constraint.
 */
export function useCart() {
  hydrate();

  const lines = computed(() => state.value.lines);
  const restaurantId = computed(() => state.value.restaurantId);
  const restaurantName = computed(() => state.value.restaurantName);

  const itemCount = computed(() =>
    state.value.lines.reduce((sum, l) => sum + l.quantity, 0),
  );

  const subtotalCents = computed(() =>
    state.value.lines.reduce((sum, l) => sum + l.priceCents * l.quantity, 0),
  );

  const isEmpty = computed(() => state.value.lines.length === 0);

  /**
   * Adds an item optimistically. Returns a rollback fn so callers can
   * revert if a follow-up server validation fails.
   */
  function add(item: MenuItem, quantity = 1, restaurantName?: string) {
    if (state.value.restaurantId && state.value.restaurantId !== item.restaurantId) {
      const ok =
        !import.meta.client ||
        confirm('Your cart contains items from another restaurant. Clear it and start a new order?');
      if (!ok) return () => {};
      state.value.lines = [];
    }

    const previous = JSON.parse(JSON.stringify(state.value)) as CartState;

    state.value.restaurantId = item.restaurantId;
    if (restaurantName) state.value.restaurantName = restaurantName;

    const existing = state.value.lines.find((l) => l.menuItemId === item.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      state.value.lines.push({
        menuItemId: item.id,
        name: item.name,
        priceCents: item.priceCents,
        imageUrl: item.imageUrl,
        restaurantId: item.restaurantId,
        quantity,
      });
    }

    persist();
    return () => {
      state.value = previous;
      persist();
    };
  }

  function remove(menuItemId: string) {
    const previous = JSON.parse(JSON.stringify(state.value)) as CartState;
    state.value.lines = state.value.lines.filter((l) => l.menuItemId !== menuItemId);
    if (state.value.lines.length === 0) {
      state.value.restaurantId = null;
      state.value.restaurantName = null;
    }
    persist();
    return () => {
      state.value = previous;
      persist();
    };
  }

  function setQuantity(menuItemId: string, quantity: number) {
    if (quantity <= 0) return remove(menuItemId);
    const previous = JSON.parse(JSON.stringify(state.value)) as CartState;
    const line = state.value.lines.find((l) => l.menuItemId === menuItemId);
    if (line) line.quantity = quantity;
    persist();
    return () => {
      state.value = previous;
      persist();
    };
  }

  function increment(menuItemId: string) {
    const line = state.value.lines.find((l) => l.menuItemId === menuItemId);
    if (line) return setQuantity(menuItemId, line.quantity + 1);
    return () => {};
  }

  function decrement(menuItemId: string) {
    const line = state.value.lines.find((l) => l.menuItemId === menuItemId);
    if (line) return setQuantity(menuItemId, line.quantity - 1);
    return () => {};
  }

  function clear() {
    state.value = { lines: [], restaurantId: null, restaurantName: null };
    persist();
  }

  return {
    lines,
    restaurantId,
    restaurantName,
    itemCount,
    subtotalCents,
    isEmpty,
    add,
    remove,
    setQuantity,
    increment,
    decrement,
    clear,
  };
}
