import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ListMenuItemsDto } from './dto/list-menu-items.dto';

@Injectable()
export class MenuService {
  constructor(private readonly prisma: PrismaService) {}

  list(filter: ListMenuItemsDto) {
    const where: Prisma.MenuItemWhereInput = {
      isAvailable: true,
      ...(filter.category ? { category: filter.category } : {}),
      ...(filter.restaurantId ? { restaurantId: filter.restaurantId } : {}),
    };

    return this.prisma.menuItem.findMany({
      where,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
      include: {
        restaurant: { select: { id: true, name: true } },
      },
    });
  }

  async categories(restaurantId?: string): Promise<string[]> {
    const rows = await this.prisma.menuItem.findMany({
      where: {
        isAvailable: true,
        ...(restaurantId ? { restaurantId } : {}),
      },
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });
    return rows.map((r) => r.category);
  }

  async getById(id: string) {
    const item = await this.prisma.menuItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException(`Menu item ${id} not found`);
    return item;
  }
}
