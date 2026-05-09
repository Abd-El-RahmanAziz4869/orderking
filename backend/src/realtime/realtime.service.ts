import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SupabaseClient, type RealtimeChannel } from '@supabase/supabase-js';
import type { OrderStatus } from '@prisma/client';

export interface OrderStatusEvent {
  orderId: string;
  status: OrderStatus;
  updatedAt: string;
}

/**
 * Pushes order events to Supabase Realtime "Broadcast" channels over HTTPS/WSS.
 *
 * This complements the database-level Postgres Changes mechanism: Broadcast
 * works on any network (uses port 443) and doesn't require the Postgres write
 * to land in Supabase Postgres. So even when the API uses a local DB, the
 * frontend still gets push updates.
 */
@Injectable()
export class RealtimeService implements OnModuleDestroy {
  private readonly logger = new Logger(RealtimeService.name);
  private readonly client: SupabaseClient | null;
  private readonly channels = new Map<string, RealtimeChannel>();

  constructor(config: ConfigService) {
    const url = config.get<string>('SUPABASE_URL');
    const key = config.get<string>('SUPABASE_ANON_KEY');

    if (!url || !key) {
      this.logger.warn(
        'SUPABASE_URL or SUPABASE_ANON_KEY not set — realtime broadcasts disabled. ' +
          'The frontend will fall back to polling on the order tracking page.',
      );
      this.client = null;
      return;
    }

    this.client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: { params: { eventsPerSecond: 10 } },
    });
  }

  async publishOrderStatus(event: OrderStatusEvent): Promise<void> {
    if (!this.client) return;

    try {
      const channel = await this.getChannel(`order:${event.orderId}`);
      const result = await channel.send({
        type: 'broadcast',
        event: 'status',
        payload: event,
      });

      if (result !== 'ok') {
        this.logger.warn(`Broadcast for order ${event.orderId} returned '${result}'`);
      }
    } catch (err) {
      this.logger.error(`Failed to broadcast order ${event.orderId}: ${(err as Error).message}`);
    }
  }

  private async getChannel(name: string): Promise<RealtimeChannel> {
    const existing = this.channels.get(name);
    if (existing) return existing;

    const channel = this.client!.channel(name, {
      config: { broadcast: { self: false, ack: true } },
    });

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error(`Subscribe timeout for channel ${name}`)),
        5000,
      );
      channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          clearTimeout(timer);
          resolve();
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          clearTimeout(timer);
          reject(new Error(`Channel ${name} entered '${status}'`));
        }
      });
    });

    this.channels.set(name, channel);
    return channel;
  }

  async onModuleDestroy() {
    if (!this.client) return;
    for (const channel of this.channels.values()) {
      await this.client.removeChannel(channel);
    }
    this.channels.clear();
  }
}
