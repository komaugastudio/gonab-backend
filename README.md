# 🚀 Gonab Backend

**Modern, Scalable Backend untuk Gonab App - Payment, Wallet, Ride & Food Services**

![Status](https://img.shields.io/badge/Status-Development-yellow?style=flat-square)
![Node](https://img.shields.io/badge/Node-20+-green?style=flat-square)
![Framework](https://img.shields.io/badge/Framework-NestJS-red?style=flat-square)
![Database](https://img.shields.io/badge/Database-PostgreSQL-blue?style=flat-square)
![Payment](https://img.shields.io/badge/Payment-Midtrans-purple?style=flat-square)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Configuration](#configuration)
- [Development](#development)
- [Deployment](#deployment)
- [Contributing](#contributing)

---

## Overview

Gonab Backend adalah server production-ready untuk aplikasi Gonab (Super App Indonesia seperti Gojek) yang menyediakan:

- 🔐 **Authentication & Authorization** - Firebase + JWT
- 💳 **Payment Gateway** - Midtrans (card, VA, e-wallet)
- 💰 **Wallet System** - GonabPay dengan PIN protection
- 📲 **Ride Service** - Ojek & Taksi Online
- 🍔 **Food Delivery** - Order & tracking
- 📊 **Transaction History** - Complete audit trail
- 🚀 **Real-time Ready** - WebSocket ready untuk tracking

---

## Features

### Core Features
- ✅ User authentication dengan Firebase + JWT
- ✅ Wallet management dengan balance, PIN, freezing
- ✅ Payment processing via Midtrans (card, VA, e-wallet)
- ✅ Transaction history dengan complete tracking
- ✅ Ride booking system (GonabRide & GonabCar)
- ✅ Food ordering system dengan restaurant management
- ✅ Driver & delivery person management
- ✅ User profile management

### Technical Features
- ✅ RESTful API design
- ✅ Input validation & error handling
- ✅ Database migrations
- ✅ Environment-based configuration
- ✅ Docker support
- ✅ Health check endpoint
- ✅ CORS enabled
- ✅ JWT authentication

### Infrastructure
- ✅ TypeORM with PostgreSQL
- ✅ Database migration tools
- ✅ Docker & Docker Compose
- ✅ Environment variable management
- ✅ Error logging

---

## Tech Stack

| Category | Technology |
|----------|------------|
| **Runtime** | Node.js 20+ |
| **Framework** | NestJS 10+ |
| **Language** | TypeScript 5+ |
| **Database** | PostgreSQL 15+ |
| **ORM** | TypeORM 0.3+ |
| **Authentication** | JWT + Passport.js |
| **Payment** | Midtrans SDK |
| **Validation** | class-validator |
| **Config** | @nestjs/config |
| **Container** | Docker |
| **Orchestration** | Docker Compose |

---

## Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- npm atau yarn
- Docker (optional)

### Installation (5 minutes)

#### Option 1: With Docker (Recommended)
```bash
# Clone & setup
git clone <repo>
cd gonab-backend
cp .env.example .env

# Start everything
docker-compose up

# Backend running on http://localhost:3000
```

#### Option 2: Manual Setup
```bash
# Install dependencies
npm install

# Create PostgreSQL database
createdb gonab_db

# Configure .env
cp .env.example .env
# Edit .env dengan database credentials

# Run migrations
npm run migration:run

# Start development
npm run start:dev

# Backend running on http://localhost:3000
```

### Verify Installation
```bash
curl http://localhost:3000/health
# Response: { "status": "ok", "timestamp": "...", "uptime": ... }
```

---

## Project Structure

```
gonab-backend/
├── src/
│   ├── main.ts                    # Bootstrap
│   ├── app.module.ts              # Root module
│   └── modules/
│       ├── auth/                  # Authentication
│       │   ├── auth.module.ts
│       │   ├── auth.service.ts
│       │   ├── auth.controller.ts
│       │   └── strategies/jwt.strategy.ts
│       ├── user/                  # User management
│       │   ├── user.module.ts
│       │   ├── user.service.ts
│       │   ├── user.controller.ts
│       │   └── entities/
│       │       ├── user.entity.ts
│       │       └── user-profile.entity.ts
│       ├── wallet/                # GonabPay Wallet
│       │   ├── wallet.module.ts
│       │   ├── wallet.service.ts
│       │   ├── wallet.controller.ts
│       │   └── entities/wallet.entity.ts
│       ├── payment/               # Midtrans Payment
│       │   ├── payment.module.ts
│       │   ├── payment.service.ts
│       │   ├── payment.controller.ts
│       │   └── entities/payment.entity.ts
│       ├── transaction/           # Transaction History
│       │   ├── transaction.module.ts
│       │   ├── transaction.service.ts
│       │   ├── transaction.controller.ts
│       │   └── entities/transaction.entity.ts
│       ├── ride/                  # GonabRide
│       │   ├── ride.module.ts
│       │   ├── ride.service.ts
│       │   ├── ride.controller.ts
│       │   └── entities/ride.entity.ts
│       ├── food/                  # GonabFood
│       │   ├── food.module.ts
│       │   ├── food.service.ts
│       │   ├── food.controller.ts
│       │   └── entities/food-item.entity.ts
│       └── health/                # Health Check
│           ├── health.module.ts
│           └── health.controller.ts
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── BACKEND_SETUP.md               # Detailed setup guide
├── BACKEND_PROGRESS.md            # Progress tracking
├── INTEGRATION_GUIDE.md           # Frontend integration
└── README.md (this file)
```

---

## API Documentation

### Base URL
```
http://localhost:3000
```

### Authentication Header
```
Authorization: Bearer <JWT_TOKEN>
```

### Key Endpoints

#### 🔐 Auth
```
POST   /auth/verify                # Get JWT token
```

#### 👤 User
```
GET    /users/profile              # Get profile
PUT    /users/profile              # Update profile
```

#### 💳 Wallet
```
GET    /wallet/balance             # Get balance
GET    /wallet/profile             # Get wallet details
POST   /wallet/set-pin             # Set PIN
```

#### 💰 Payment (Midtrans)
```
POST   /payment/initiate           # Start payment/topup
GET    /payment/status/:orderId    # Check payment status
POST   /payment/callback           # Webhook handler
```

#### 📋 Transactions
```
GET    /transactions               # Get transaction history
GET    /transactions/:id           # Get transaction detail
```

#### 🚗 Rides
```
POST   /rides                      # Create ride booking
GET    /rides                      # Get user rides
```

#### 🍔 Food
```
POST   /orders                     # Create food order
GET    /orders                     # Get user orders
```

#### 🏥 Health
```
GET    /health                     # Server status
```

---

## Configuration

### Environment Variables

```env
# Server
NODE_ENV=development
PORT=3000
API_URL=http://localhost:3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=gonab_db
DB_LOGGING=false
DB_SYNCHRONIZE=true

# JWT
JWT_SECRET=your_secret_key_min_32_chars_long
JWT_EXPIRATION=24h

# Firebase (optional)
FIREBASE_PROJECT_ID=...
FIREBASE_PRIVATE_KEY=...
FIREBASE_CLIENT_EMAIL=...

# Midtrans Payment Gateway
MIDTRANS_SERVER_KEY=your_midtrans_server_key
MIDTRANS_CLIENT_KEY=your_midtrans_client_key
MIDTRANS_ENVIRONMENT=sandbox

# Email (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASSWORD=...

# SMS (optional)
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
```

---

## Development

### Commands

```bash
# Development with hot reload
npm run start:dev

# Build for production
npm run build

# Start production
npm run start:prod

# Lint code
npm run lint

# Format code
npm run format

# Run tests
npm run test

# Run tests with coverage
npm run test:cov

# Database migrations
npm run migration:generate   # Generate migration
npm run migration:run        # Run migrations
npm run migration:revert     # Revert last migration
```

### Development Workflow

1. **Start backend**
   ```bash
   npm run start:dev
   ```

2. **Make changes** - Files auto-reload

3. **Test endpoints** - Use Postman/Insomnia or curl

4. **Commit changes** - Git workflow

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov
```

### Debugging

```bash
# Start with debugger
npm run start:debug

# Then attach debugger in VSCode
```

---

## Database

### Entities

**9 core tables:**
- `users` - User profiles
- `user_profiles` - Extended user data
- `wallets` - Wallet balance & PIN
- `transactions` - Transaction history
- `payments` - Payment records
- `rides` - Ride bookings
- `drivers` - Driver profiles
- `restaurants` - Restaurant data
- `orders` - Food orders

### Migrations

```bash
# Generate new migration
npm run migration:generate

# Run pending migrations
npm run migration:run

# Revert last migration
npm run migration:revert

# View migration status
npm run migration:status
```

### Backup & Restore

```bash
# Backup database
pg_dump -U postgres gonab_db > backup.sql

# Restore from backup
psql -U postgres gonab_db < backup.sql
```

---

## Deployment

### Docker Deployment

```bash
# Build image
docker build -t gonab-backend:latest .

# Run container
docker run -p 3000:3000 \
  -e DB_HOST=db.example.com \
  -e JWT_SECRET=your_secret \
  gonab-backend:latest
```

### Production Checklist

- [ ] Set NODE_ENV=production
- [ ] Use strong JWT_SECRET (32+ chars)
- [ ] Use production database
- [ ] Enable HTTPS
- [ ] Setup rate limiting
- [ ] Configure CORS properly
- [ ] Setup error monitoring (Sentry)
- [ ] Setup logging service
- [ ] Configure backups
- [ ] Setup monitoring & alerts
- [ ] Use environment variables for secrets
- [ ] Run security audit

### Deployment Commands

```bash
# Build
npm run build

# Start
npm run start:prod

# With PM2 (process manager)
pm2 start dist/main.js --name "gonab-api"
```

---

## Performance

### Database Optimization
- Indexes on frequently queried fields
- Connection pooling via TypeORM
- Query optimization

### API Optimization
- Pagination for lists
- Caching ready (Redis configured in docker-compose)
- Compression enabled
- CORS configured

### Monitoring
- Health check endpoint
- Request logging
- Error tracking ready
- Uptime monitoring

---

## Security

### Implemented
- ✅ JWT authentication
- ✅ Password hashing
- ✅ Input validation
- ✅ CORS protection
- ✅ Environment variable protection

### To Implement
- [ ] Rate limiting
- [ ] API key validation
- [ ] SQL injection prevention (via ORM)
- [ ] XSS protection
- [ ] CSRF protection
- [ ] SSL/TLS (production)
- [ ] Data encryption at rest
- [ ] Security headers

---

## Troubleshooting

### Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution:** 
- Ensure PostgreSQL is running
- Check credentials in .env
- Verify database exists

### Port Already in Use
```
Error: EADDRINUSE :::3000
```
**Solution:**
```bash
lsof -i :3000
kill -9 <PID>
```

### Midtrans Payment Error
- Verify MIDTRANS_SERVER_KEY & CLIENT_KEY
- Check webhook URL configuration
- Use sandbox environment for testing

### JWT Token Invalid
- Verify JWT_SECRET is consistent
- Check token expiration (24h default)
- Ensure AuthGuard is properly configured

---

## Contributing

1. **Fork repository**
2. **Create feature branch**: `git checkout -b feature/amazing`
3. **Make changes** & test locally
4. **Commit**: `git commit -m 'Add amazing feature'`
5. **Push**: `git push origin feature/amazing`
6. **Create Pull Request**

---

## Support

- 📖 **Documentation**: See BACKEND_SETUP.md
- 🔗 **Integration**: See INTEGRATION_GUIDE.md
- 📊 **Progress**: See BACKEND_PROGRESS.md
- 💬 **Issues**: GitHub Issues

---

## Roadmap

### Phase 1: MVP ✅
- [x] Auth system
- [x] Wallet system
- [x] Payment integration (Midtrans)
- [x] Ride booking API
- [x] Food ordering API

### Phase 2: Enhancement (Next 2 weeks)
- [ ] Real-time tracking (WebSocket)
- [ ] Push notifications
- [ ] Admin dashboard API
- [ ] Analytics API
- [ ] Advanced search

### Phase 3: Scale (1-3 months)
- [ ] Driver management system
- [ ] Restaurant management
- [ ] Insurance products
- [ ] Loan/credit products
- [ ] Performance optimization

---

## Stats

| Metric | Value |
|--------|-------|
| **Framework** | NestJS 10+ |
| **Database** | PostgreSQL 15+ |
| **API Endpoints** | 20+ endpoints |
| **Tables** | 9 core entities |
| **Authentication** | JWT + Firebase |
| **Payment Gateway** | Midtrans |
| **Languages** | TypeScript |
| **Type Safety** | 100% |

---

## License

Proprietary - Gonab App Inc.

---

## Team

- **Architecture**: Backend Structure
- **Payment**: Midtrans Integration
- **Database**: PostgreSQL + TypeORM
- **Infrastructure**: Docker & Deployment

---

## Version

**Current:** 1.0.0  
**Last Updated:** March 5, 2026

---

## Quick Links

- 📖 [Backend Setup Guide](./BACKEND_SETUP.md)
- 🔗 [Frontend Integration](./INTEGRATION_GUIDE.md)
- 📊 [Progress Tracking](./BACKEND_PROGRESS.md)
- 🔧 [API Endpoints](./BACKEND_SETUP.md#api-documentation)

---

## 🚀 Ready to Go!

Backend Gonab sudah siap untuk development. 

**Langkah selanjutnya:**
1. Setup PostgreSQL & environment
2. Run `npm install && npm run start:dev`
3. Test endpoints dengan Postman
4. Integrate dengan frontend
5. Test payment flow dengan Midtrans
6. Deploy to production

**Questions?** Check BACKEND_SETUP.md atau INTEGRATION_GUIDE.md untuk panduan lengkap.

---

Made with ❤️ for Gonab App
