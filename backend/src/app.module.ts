import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { ItemsModule } from './items/items.module';
import { typeOrmConfig } from './config/typeorm.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => typeOrmConfig,
    }),
    CacheModule.register({
      isGlobal: true,
      ttl: 60000, // 60 seconds cache
      max: 100, // maximum number of items in cache
    }),
    ItemsModule,
  ],
})
export class AppModule {}
