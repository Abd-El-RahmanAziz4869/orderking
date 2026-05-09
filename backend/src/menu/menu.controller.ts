import { Controller, Get, Param, Query } from '@nestjs/common';
import { MenuService } from './menu.service';
import { ListMenuItemsDto } from './dto/list-menu-items.dto';

@Controller('menu-items')
export class MenuController {
  constructor(private readonly menu: MenuService) {}

  @Get()
  list(@Query() query: ListMenuItemsDto) {
    return this.menu.list(query);
  }

  @Get('categories')
  categories(@Query('restaurantId') restaurantId?: string) {
    return this.menu.categories(restaurantId);
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.menu.getById(id);
  }
}
