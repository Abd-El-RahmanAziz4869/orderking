import { Controller, Get, Param } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurants: RestaurantsService) {}

  @Get()
  list() {
    return this.restaurants.list();
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.restaurants.getById(id);
  }
}
