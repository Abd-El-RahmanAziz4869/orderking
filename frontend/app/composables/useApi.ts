import type {
  CreateOrderPayload,
  MenuItem,
  Order,
  Restaurant,
} from '~/types/api';

/**
 * Thin typed wrapper around $fetch / useFetch pointing at the NestJS API.
 * Centralises base URL + auth header injection.
 */
export function useApi() {
  const config = useRuntimeConfig();
  const base = config.public.apiBase;

  async function request<T>(path: string, opts: Parameters<typeof $fetch<T>>[1] = {}): Promise<T> {
    const supabase = useNuxtApp().$supabase;
    let headers: Record<string, string> = { ...((opts.headers as Record<string, string>) ?? {}) };

    if (supabase) {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (token) headers = { ...headers, Authorization: `Bearer ${token}` };
    }

    return $fetch<T>(`${base}/api${path}`, { ...opts, headers });
  }

  return {
    listRestaurants: () => request<Restaurant[]>('/restaurants'),

    listMenuItems: (params: { category?: string; restaurantId?: string } = {}) => {
      const q = new URLSearchParams();
      if (params.category) q.set('category', params.category);
      if (params.restaurantId) q.set('restaurantId', params.restaurantId);
      const qs = q.toString();
      return request<MenuItem[]>(`/menu-items${qs ? `?${qs}` : ''}`);
    },

    listCategories: (restaurantId?: string) => {
      const qs = restaurantId ? `?restaurantId=${encodeURIComponent(restaurantId)}` : '';
      return request<string[]>(`/menu-items/categories${qs}`);
    },

    createOrder: (payload: CreateOrderPayload) =>
      request<Order>('/orders', { method: 'POST', body: payload }),

    getOrder: (id: string) => request<Order>(`/orders/${id}`),
  };
}
