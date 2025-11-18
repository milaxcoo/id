import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Item } from './entities/item.entity';
import { GetItemsDto } from './dto/get-items.dto';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemsRepository: Repository<Item>,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
  ) {}

  async findAll(getItemsDto: GetItemsDto) {
    const { limit = 100, offset = 0 } = getItemsDto;
    
    // Create cache key
    const cacheKey = `items_${limit}_${offset}`;
    
    // Try to get from cache
    const cached = await this.cacheManager.get(cacheKey);
    if (cached) {
      return cached;
    }

    // If not in cache, query database
    const [items, total] = await this.itemsRepository.findAndCount({
      take: limit,
      skip: offset,
      order: {
        id: 'ASC',
      },
      // Select only necessary fields for better performance
      select: ['id', 'name', 'createdAt'],
    });

    const result = {
      data: items,
      total,
      limit,
      offset,
    };

    // Store in cache
    await this.cacheManager.set(cacheKey, result);

    return result;
  }

  async getCount(): Promise<number> {
    return this.itemsRepository.count();
  }
}
