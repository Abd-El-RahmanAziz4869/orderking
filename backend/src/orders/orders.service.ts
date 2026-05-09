import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RealtimeService } from '../realtime/realtime.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { PaymentService } from './payment.service';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly payment: PaymentService,
    private readonly realtime: RealtimeService,
  ) {}

  async create(dto: CreateOrderDto, userId?: string) {
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: dto.restaurantId },
    });
    if (!restaurant) throw new NotFoundException('Restaurant not found');
    if (!restaurant.isOpen) throw new BadRequestException('Restaurant is currently closed');

    const ids = dto.items.map((i) => i.menuItemId);
    const menuItems = await this.prisma.menuItem.findMany({
      where: { id: { in: ids }, restaurantId: dto.restaurantId, isAvailable: true },
    });

    if (menuItems.length !== new Set(ids).size) {
      throw new BadRequestException(
        'One or more menu items are unavailable or do not belong to the restaurant',
      );
    }

    const priceMap = new Map(menuItems.map((m) => [m.id, m]));

    let totalCents = 0;
    const orderItemsData: Prisma.OrderItemCreateWithoutOrderInput[] = dto.items.map((i) => {
      const item = priceMap.get(i.menuItemId)!;
      const subtotal = item.priceCents * i.quantity;
      totalCents += subtotal;
      return {
        quantity: i.quantity,
        unitPriceCents: item.priceCents,
        nameSnapshot: item.name,
        menuItem: { connect: { id: item.id } },
      };
    });

    const payment = await this.payment.charge(totalCents, `Order at ${restaurant.name}`);
    if (!payment.success) throw new BadRequestException('Payment failed');

    const order = await this.prisma.order.create({
      data: {
        restaurantId: dto.restaurantId,
        userId: userId ?? null,
        customerName: dto.customerName,
        customerPhone: dto.customerPhone,
        address: dto.address,
        notes: dto.notes,
        status: OrderStatus.CONFIRMED,
        totalCents,
        paymentRef: payment.paymentRef,
        items: { create: orderItemsData },
      },
      include: this.orderInclude,
    });

    this.logger.log(`Order ${order.id} created (${totalCents}¢, user=${userId ?? 'guest'})`);

    void this.realtime.publishOrderStatus({
      orderId: order.id,
      status: order.status,
      updatedAt: order.updatedAt.toISOString(),
    });

    return order;
  }

  async getById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: this.orderInclude,
    });
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    return order;
  }

  async updateStatus(id: string, status: OrderStatus) {
    await this.getById(id);
    const updated = await this.prisma.order.update({
      where: { id },
      data: { status },
      include: this.orderInclude,
    });

    void this.realtime.publishOrderStatus({
      orderId: updated.id,
      status: updated.status,
      updatedAt: updated.updatedAt.toISOString(),
    });

    return updated;
  }

  private get orderInclude() {
    return {
      restaurant: { select: { id: true, name: true, address: true } },
      items: {
        include: {
          menuItem: { select: { id: true, name: true, imageUrl: true } },
        },
      },
    } satisfies Prisma.OrderInclude;
  }
}
