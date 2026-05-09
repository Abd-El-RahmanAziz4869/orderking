import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.restaurant.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async getById(id: string) {
    const r = await this.prisma.restaurant.findUnique({ where: { id } });
    if (!r) throw new NotFoundException(`Restaurant ${id} not found`);
    return r;
  }
}
