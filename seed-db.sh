#!/bin/bash

echo "🗄️  Initializing database with seed data..."
echo ""

# Check if backend container is running
if ! docker ps | grep -q loadtest_backend; then
    echo "❌ Backend container is not running. Please start it first with:"
    echo "   docker-compose up -d"
    exit 1
fi

echo "Running seed script in backend container..."
docker-compose exec backend npm run seed

echo ""
echo "✅ Database seeding completed!"
echo ""
