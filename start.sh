#!/bin/bash

echo "🚀 Starting Load Testing Application..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Stop any existing containers
echo "📦 Stopping existing containers..."
docker-compose down

echo ""
echo "🔨 Building and starting services..."
docker-compose up --build -d

echo ""
echo "⏳ Waiting for services to be ready..."
echo ""

# Wait for PostgreSQL
echo "Waiting for PostgreSQL..."
sleep 5

# Wait for backend
echo "Waiting for backend API..."
until curl -f http://localhost:3000/items/count > /dev/null 2>&1; do
    echo "  - Backend not ready yet, waiting..."
    sleep 2
done

echo ""
echo "✅ All services are ready!"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📱 Frontend:  http://localhost:8080"
echo "🔧 Backend:   http://localhost:3000"
echo "📊 API Test:  http://localhost:3000/items?limit=10"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "To view logs: docker-compose logs -f"
echo "To stop:      docker-compose down"
echo ""
