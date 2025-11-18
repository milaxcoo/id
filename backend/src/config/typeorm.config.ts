import { DataSource, DataSourceOptions } from 'typeorm';
import { Item } from '../items/entities/item.entity';

export const typeOrmConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
  username: process.env.DATABASE_USER || 'postgres',
  password: process.env.DATABASE_PASSWORD || 'postgres',
  database: process.env.DATABASE_NAME || 'loadtest',
  entities: [Item],
  migrations: ['dist/database/migrations/*.js'],
  synchronize: true, // Auto-create tables in Docker
  logging: false,
  // Connection pool settings for better performance
  extra: {
    max: 20, // maximum pool size
    min: 5,  // minimum pool size
    idleTimeoutMillis: 30000,
  },
};

export const dataSource = new DataSource(typeOrmConfig);
