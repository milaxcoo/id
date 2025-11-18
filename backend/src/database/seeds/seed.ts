import { DataSource } from 'typeorm';
import { typeOrmConfig } from '../../config/typeorm.config';

async function seed() {
  const dataSource = new DataSource(typeOrmConfig);
  
  try {
    await dataSource.initialize();
    console.log('Database connection established');

    const queryRunner = dataSource.createQueryRunner();
    
    // Check if items already exist
    const count = await queryRunner.query('SELECT COUNT(*) FROM items');
    const currentCount = parseInt(count[0].count, 10);
    
    if (currentCount >= 50000) {
      console.log(`Database already has ${currentCount} items. Skipping seed.`);
      await queryRunner.release();
      await dataSource.destroy();
      return;
    }

    console.log('Starting to seed items...');
    const batchSize = 1000;
    const totalItems = 50000;

    for (let i = 0; i < totalItems; i += batchSize) {
      const values = [];
      for (let j = 0; j < batchSize && i + j < totalItems; j++) {
        const itemNumber = i + j + 1;
        values.push(`('Item #${itemNumber}', CURRENT_TIMESTAMP)`);
      }

      await queryRunner.query(
        `INSERT INTO items (name, created_at) VALUES ${values.join(', ')}`,
      );

      console.log(`Inserted ${Math.min(i + batchSize, totalItems)} / ${totalItems} items`);
    }

    await queryRunner.release();
    console.log('Seeding completed successfully!');
    
    await dataSource.destroy();
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

seed();
