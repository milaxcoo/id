import { Controller, Get, Query } from '@nestjs/common';
import { ItemsService } from './items.service';
import { GetItemsDto } from './dto/get-items.dto';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  async findAll(@Query() getItemsDto: GetItemsDto) {
    return this.itemsService.findAll(getItemsDto);
  }

  @Get('count')
  async getCount() {
    const count = await this.itemsService.getCount();
    return { count };
  }
}
