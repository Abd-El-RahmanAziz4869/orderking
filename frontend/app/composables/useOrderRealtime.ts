import type { Order, OrderStatus } from '~/types/api';

interface BroadcastPayload {
  orderId: string;
  status: OrderStatus;
  updatedAt?: string;
}

/**
 * Subscribes to live status updates for a single order via Supabase Realtime.
 *
 * Listens on TWO mechanisms simultaneously:
 *   1. Broadcast (`order:<id>` channel, event "status") — pushed by the NestJS
 *      backend over HTTPS/WSS regardless of where the DB lives.
 *   2. Postgres Changes (UPDATE on the Order row) — fires when the API uses
 *      Supabase Postgres directly.
 *
 * Whichever message arrives first wins. The page that consumes this composable
 * also keeps a polling fallback for environments where Supabase isn't configured.
 */
export function useOrderRealtime(orderId: MaybeRefOrGetter<string>) {
  const status = ref<OrderStatus | null>(null);
  const isConnected = ref(false);
  const lastSource = ref<'broadcast' | 'postgres' | null>(null);

  let cleanup: (() => void) | null = null;

  function start(initial: Order | null) {
    if (initial) status.value = initial.status;

    const supabase = useNuxtApp().$supabase;
    if (!supabase) return;

    const id = toValue(orderId);
    if (!id) return;

    const channel = supabase
      .channel(`order:${id}`, { config: { broadcast: { self: true } } })
      .on('broadcast', { event: 'status' }, ({ payload }: { payload: BroadcastPayload }) => {
        if (payload?.status) {
          status.value = payload.status;
          lastSource.value = 'broadcast';
        }
      })
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'Order',
          filter: `id=eq.${id}`,
        },
        (payload: { new: { status: OrderStatus } }) => {
          if (payload.new?.status) {
            status.value = payload.new.status;
            lastSource.value = 'postgres';
          }
        },
      )
      .subscribe((s: string) => {
        isConnected.value = s === 'SUBSCRIBED';
      });

    cleanup = () => {
      supabase.removeChannel(channel);
      isConnected.value = false;
    };
  }

  onScopeDispose(() => cleanup?.());

  return { status, isConnected, lastSource, start };
}
