import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';

export interface MockPaymentResult {
  success: boolean;
  paymentRef: string;
}

/**
 * Mock payment processor — always succeeds and returns a synthetic reference.
 * Replace with a real Stripe/PSP integration when going live.
 */
@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  async charge(amountCents: number, description: string): Promise<MockPaymentResult> {
    const paymentRef = `mock_${randomUUID()}`;
    this.logger.log(`[mock-payment] charged ${amountCents}¢ — ${description} → ${paymentRef}`);
    return { success: true, paymentRef };
  }
}
