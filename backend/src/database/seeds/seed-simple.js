const { Client } = require('pg');

async function seed() {
  const client = new Client({
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT, 10) || 5432,
    user: process.env.DATABASE_USER || 'postgres',
    password: process.env.DATABASE_PASSWORD || 'postgres',
    database: process.env.DATABASE_NAME || 'loadtest',
  });

  try {
    await client.connect();
    console.log('Database connection established');

    // Check if items already exist
    const countResult = await client.query('SELECT COUNT(*) FROM items');
    const currentCount = parseInt(countResult.rows[0].count, 10);

    if (currentCount >= 50000) {
      console.log(`Database already has ${currentCount} items. Skipping seed.`);
      await client.end();
      return;
    }

    console.log('Starting to seed items...');
    const batchSize = 1000;
    const totalItems = 50000;

    for (let i = 0; i < totalItems; i += batchSize) {
      const values = [];
      const params = [];
      let paramIndex = 1;

      for (let j = 0; j < batchSize && i + j < totalItems; j++) {
        const itemNumber = i + j + 1;
        values.push(`($${paramIndex}, CURRENT_TIMESTAMP)`);
        params.push(`Item #${itemNumber}`);
        paramIndex++;
      }

      await client.query(
        `INSERT INTO items (name, created_at) VALUES ${values.join(', ')}`,
        params
      );

      console.log(`Inserted ${Math.min(i + batchSize, totalItems)} / ${totalItems} items`);
    }

    console.log('Seeding completed successfully!');
    await client.end();
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

seed();
