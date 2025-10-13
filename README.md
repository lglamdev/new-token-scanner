# New Token Scanner
##  Architecture
```
src/
├── database/               # Database layer
│   └── seeds/              # Database data
├── modules/
│   └── tokens/            # Token operations
│   └── networks/          # networks operations
```

## 📋 Prerequisites

- Node.js 18+
- PostgreSQL 12+
- Docker & Docker Compose

## 🚀 Quick Start
### 2. Environment Setup

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Database Setup

```bash
# Start PostgreSQL with Docker
docker-compose up -d

# Run migrations
npm run migration:run

# Seed data (optional)
npx ts-node src/database/seeds/seed.ts
```

### 4. Start Application

```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```