import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateItemsTable1700000000001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'items',
        columns: [
          {
            name: 'id',
            type: 'int',
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          {
            name: 'name',
            type: 'text',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create index on created_at for better query performance
    await queryRunner.createIndex(
      'items',
      new TableIndex({
        name: 'IDX_ITEMS_CREATED_AT',
        columnNames: ['created_at'],
      }),
    );

    // Seed 50,000 items
    console.log('Starting to seed 50,000 items...');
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

    console.log('Seeding completed!');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex('items', 'IDX_ITEMS_CREATED_AT');
    await queryRunner.dropTable('items');
  }
}
