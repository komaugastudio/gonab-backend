# 🚀 Gonab Backend Setup Guide

## Quick Start (5 minutes)

### 1. Install Dependencies
```bash
cd gonab-backend
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env
```

Update `.env` with your configuration:
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=gonab_db

# JWT
JWT_SECRET=your_jwt_secret_key_min_32_chars_long

# Midtrans
MIDTRANS_SERVER_KEY=your_midtrans_server_key
MIDTRANS_CLIENT_KEY=your_midtrans_client_key
MIDTRANS_ENVIRONMENT=sandbox
```

### 3. Setup PostgreSQL Database

**Using Docker (Recommended):**
```bash
docker run -d \
  --name gonab-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=gonab_db \
  -p 5432:5432 \
  postgres:15-alpine
```

**Or manually:**
- Install PostgreSQL 15+
- Create database: `createdb gonab_db`

### 4. Run Migrations
```bash
npm run migration:run
```

### 5. Start Backend
```bash
npm run start:dev
```

Backend akan running di `http://localhost:3000`

---

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication
Semua endpoint (kecuali `/auth/verify`) memerlukan header:
```
Authorization: Bearer <JWT_TOKEN>
```

---

## 🔐 Auth Module

### 1. Verify Firebase Token
**POST** `/auth/verify`

**Request:**
```json
{
  "firebaseUid": "user_firebase_uid",
  "phoneNumber": "+62812345678"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 👤 User Module

### 1. Get User Profile
**GET** `/users/profile`

**Response:**
```json
{
  "id": "uuid",
  "phoneNumber": "+62812345678",
  "email": "user@example.com",
  "role": "user",
  "profile": {
    "firstName": "John",
    "lastName": "Doe",
    "profilePhotoUrl": "...",
    "address": "Jl. Example",
    "city": "Jakarta"
  }
}
```

### 2. Update User Profile
**PUT** `/users/profile`

**Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "city": "Jakarta",
  "address": "Jl. Example No 123"
}
```

---

## 💳 Wallet Module

### 1. Get Wallet Balance
**GET** `/wallet/balance`

**Response:**
```json
{
  "balance": 150000,
  "balanceLocked": 0
}
```

### 2. Get Wallet Profile
**GET** `/wallet/profile`

**Response:**
```json
{
  "id": "uuid",
  "userId": "uuid",
  "balance": 150000,
  "balanceLocked": 0,
  "isFrozen": false,
  "hasPin": false,
  "createdAt": "2024-03-05T10:00:00Z"
}
```

### 3. Set PIN
**POST** `/wallet/set-pin`

**Request:**
```json
{
  "pin": "123456"
}
```

---

## 💰 Payment Module (Midtrans Integration)

### 1. Initiate Payment (Top-up)
**POST** `/payment/initiate`

**Request:**
```json
{
  "amount": 50000,
  "paymentType": "topup",
  "paymentMethod": "card"
}
```

**Response:**
```json
{
  "redirectUrl": "https://app.sandbox.midtrans.com/snap/v4/redirection/...",
  "token": "...",
  "orderId": "topup-user-123456-1709638234"
}
```

### 2. Check Payment Status
**GET** `/payment/status/:orderId`

**Response:**
```json
{
  "transactionId": "topup-user-123456-1709638234",
  "amount": 50000,
  "status": "success",
  "paymentStatus": "settlement",
  "createdAt": "2024-03-05T10:00:00Z",
  "completedAt": "2024-03-05T10:05:00Z"
}
```

### 3. Payment Webhook (Midtrans Callback)
**POST** `/payment/callback`

Handled automatically. Configure in Midtrans Dashboard:
- Set Webhook URL to: `http://your-domain.com/payment/callback`

---

## 📋 Transaction Module

### 1. Get User Transactions
**GET** `/transactions?limit=20&offset=0`

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "type": "topup",
      "amount": 50000,
      "description": "Top Up GonabPay via card",
      "status": "success",
      "balanceBefore": 100000,
      "balanceAfter": 150000,
      "paymentMethod": "card",
      "createdAt": "2024-03-05T10:00:00Z"
    }
  ],
  "total": 1
}
```

### 2. Get Transaction Details
**GET** `/transactions/:id`

---

## 🚗 Ride Module

### 1. Create Ride
**POST** `/rides`

**Request:**
```json
{
  "serviceType": "gonabride",
  "pickupLocation": "Oyehe, Nabire",
  "pickupLatitude": -1.1234,
  "pickupLongitude": 135.5678,
  "dropoffLocation": "Airport",
  "dropoffLatitude": -1.2345,
  "dropoffLongitude": 135.6789,
  "fare": 50000
}
```

### 2. Get User Rides
**GET** `/rides`

---

## 🍔 Food Module

### 1. Create Order
**POST** `/orders`

**Request:**
```json
{
  "restaurantId": "uuid",
  "items": [
    {
      "foodItemId": "uuid",
      "quantity": 2,
      "price": 35000
    }
  ],
  "subtotal": 70000,
  "deliveryFee": 10000,
  "totalPrice": 80000,
  "deliveryAddress": "Jl. Example, Jakarta",
  "deliveryLatitude": -6.2088,
  "deliveryLongitude": 106.6753
}
```

### 2. Get User Orders
**GET** `/orders`

---

## 🏥 Health Check

### Check Backend Status
**GET** `/health`

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-03-05T10:00:00Z",
  "uptime": 3600
}
```

---

## 🔧 Development Commands

```bash
# Start development server (with hot reload)
npm run start:dev

# Build for production
npm run build

# Start production
npm run start:prod

# Run linter
npm lint

# Run tests
npm test

# Run tests with coverage
npm test:cov

# Generate database migration
npm run migration:generate

# Run database migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

---

## 🗄️ Database Schema

### Core Tables
- `users` - User profiles
- `user_profiles` - Extended user information
- `wallets` - User wallets
- `transactions` - Transaction history
- `payments` - Payment records (Midtrans)
- `rides` - Ride bookings
- `drivers` - Driver information
- `restaurants` - Restaurant information
- `food_items` - Menu items
- `orders` - Food orders

---

## 🔐 Security Checklist

- [ ] Set secure JWT_SECRET (min 32 characters)
- [ ] Use strong database password
- [ ] Enable HTTPS in production
- [ ] Setup rate limiting
- [ ] Configure CORS properly
- [ ] Setup environment variables
- [ ] Enable database backups
- [ ] Setup monitoring & logging
- [ ] Configure firewall rules

---

## 🚨 Common Issues

### 1. Database Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
- Ensure PostgreSQL is running: `sudo service postgresql status`
- Check DB credentials in `.env`
- Verify database exists: `psql -l`

### 2. Port 3000 Already in Use
```
Error: listen EADDRINUSE :::3000
```

**Solution:**
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### 3. Midtrans Error
Check that:
- MIDTRANS_SERVER_KEY is correct
- MIDTRANS_ENVIRONMENT matches your account
- Webhook URL is properly configured

---

## 📝 Next Steps

1. **Complete Payment Integration** - Test with Midtrans Sandbox
2. **Add Real Ride System** - Implement driver matching algorithm
3. **Add Real Food System** - Restaurant management
4. **Setup Real-time** - WebSocket for tracking
5. **Add Authentication** - Integrate with Firebase properly
6. **Deploy to Production** - Choose hosting (AWS, GCP, etc)

---

## 📞 Support

For issues or questions:
1. Check the logs: `npm run start:dev`
2. Review database state: `psql gonab_db`
3. Test endpoints with Postman/Insomnia

---

**Backend Version:** 1.0.0  
**Last Updated:** March 5, 2026
