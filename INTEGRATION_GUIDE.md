# 🔗 Frontend-Backend Integration Guide

## Overview

Integrasi antara **Gonab Frontend** (React) dan **Gonab Backend** (NestJS) untuk payment & wallet system.

---

## Setup

### 1. Backend Configuration
Copy `.env.example` to `.env` dan set:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=gonab_db
JWT_SECRET=your_secret_min_32_chars
MIDTRANS_SERVER_KEY=xxx
MIDTRANS_CLIENT_KEY=xxx
```

### 2. Frontend Configuration
Update `src/main.jsx` to set API URL:
```javascript
// src/config/api.js (buat file baru)
export const API_URL = process.env.VITE_API_URL || 'http://localhost:3000';
```

Update `.env`:
```env
VITE_API_URL=http://localhost:3000
```

---

## API Client Setup

### Create API Service
Buat file `src/services/apiClient.js`:

```javascript
import axios from 'axios';
import { auth } from '../firebase';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor untuk menambah token
apiClient.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    // Verify dan dapatkan JWT untuk backend
    try {
      const response = await axios.post(`${API_URL}/auth/verify`, {
        firebaseUid: user.uid,
        phoneNumber: user.phoneNumber,
      });
      config.headers.Authorization = `Bearer ${response.data.accessToken}`;
    } catch (error) {
      console.error('Failed to get JWT token:', error);
    }
  }
  return config;
});

export default apiClient;
```

---

## 🔐 Authentication Flow

### Current Flow (Frontend)
```
User → Firebase Login → Firebase Auth Token → Frontend
```

### New Flow (with Backend)
```
User → Firebase Login → Firebase Auth Token 
  → Send to /auth/verify 
  → Get JWT Token 
  → Store in localStorage
  → Use for all API calls
```

### Update WalletContext Authentication

Edit `src/context/WalletContext.jsx`:

```javascript
import React, { createContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import apiClient from '../services/apiClient';

export const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jwtToken, setJwtToken] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Get JWT token from backend
          const response = await axios.post(
            `${import.meta.env.VITE_API_URL}/auth/verify`,
            {
              firebaseUid: user.uid,
              phoneNumber: user.phoneNumber,
            }
          );
          setJwtToken(response.data.accessToken);
          localStorage.setItem('jwtToken', response.data.accessToken);

          // Fetch wallet balance
          const balanceResponse = await apiClient.get('/wallet/balance');
          setBalance(balanceResponse.data.balance);

          // Fetch transactions
          const transResponse = await apiClient.get('/transactions?limit=50');
          setTransactions(transResponse.data.data);
        } catch (error) {
          console.error('Failed to sync with backend:', error);
        }
        setLoading(false);
      } else {
        setBalance(0);
        setTransactions([]);
        setJwtToken(null);
        localStorage.removeItem('jwtToken');
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const topUp = async (amount, method = 'card') => {
    try {
      // Call backend to initiate payment
      const response = await apiClient.post('/payment/initiate', {
        amount,
        paymentType: 'topup',
        paymentMethod: method,
      });

      return response.data; // { redirectUrl, token, orderId }
    } catch (error) {
      console.error('Top up failed:', error);
      return null;
    }
  };

  const pay = async (amount, description, type = 'payment', details = '') => {
    try {
      // Deduct from wallet
      const response = await apiClient.post('/transactions', {
        type,
        amount,
        description: description || details,
        paymentMethod: 'wallet',
      });

      if (response.data.status === 'success') {
        // Update balance locally
        setBalance(response.data.balanceAfter);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Payment failed:', error);
      return false;
    }
  };

  return (
    <WalletContext.Provider
      value={{
        balance,
        transactions,
        loading,
        jwtToken,
        topUp,
        pay,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};
```

---

## 💳 Update Top-up Modal

Edit `src/components/modals/TopUpModal.jsx`:

```javascript
import React, { useState, useContext } from 'react';
import { WalletContext } from '../../context/WalletContext';
import { useLanguage } from '../../context/LanguageContext';

const TopUpModal = ({ onClose }) => {
  const { topUp } = useContext(WalletContext);
  const { language } = useLanguage();
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('card');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleTopUp = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Jumlah tidak valid');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await topUp(parseFloat(amount), method);
      
      if (result && result.redirectUrl) {
        // Redirect ke Midtrans Snap
        window.location.href = result.redirectUrl;
      } else {
        setError('Gagal memulai pembayaran');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
      <div className="bg-white w-full rounded-t-3xl p-6 max-w-md mx-auto">
        <h2 className="text-2xl font-bold mb-4">Top Up Saldo</h2>

        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Rp 0"
          className="w-full p-3 border rounded-xl mb-4"
        />

        <div className="grid grid-cols-2 gap-2 mb-4">
          {['card', 'va', 'ewallet'].map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`p-2 rounded border ${
                method === m ? 'border-green-500 bg-green-50' : 'border-gray-300'
              }`}
            >
              {m === 'card' && 'Kartu Kredit'}
              {m === 'va' && 'Transfer Bank'}
              {m === 'ewallet' && 'E-Wallet'}
            </button>
          ))}
        </div>

        {error && <div className="text-red-500 text-sm mb-4">{error}</div>}

        <button
          onClick={handleTopUp}
          disabled={loading}
          className="w-full bg-green-600 text-white p-3 rounded-xl font-semibold disabled:opacity-50"
        >
          {loading ? 'Memproses...' : 'Lanjutkan ke Pembayaran'}
        </button>

        <button
          onClick={onClose}
          className="w-full mt-2 p-3 text-gray-600"
        >
          Batal
        </button>
      </div>
    </div>
  );
};

export default TopUpModal;
```

---

## 🏍️ Update Ride Booking

Edit `src/screens/GonabRideScreen.jsx`:

```javascript
const handleConfirmBooking = async () => {
  if (!selectedVehicle || !dropoff) return;

  const finalPrice = calculatePrice(selectedVehicle);

  // Check wallet balance
  if (balance < finalPrice) {
    setBookingError('Saldo tidak cukup');
    setBookingStatus('error');
    return;
  }

  setBookingStatus('processing');

  try {
    // Send ride booking ke backend
    const response = await apiClient.post('/rides', {
      serviceType: selectedVehicle.id,
      pickupLocation: pickup,
      pickupLatitude: -1.1234, // Get from map
      pickupLongitude: 135.5678,
      dropoffLocation: dropoff,
      dropoffLatitude: -1.2345,
      dropoffLongitude: 135.6789,
      fare: finalPrice,
      passengerCount: passengers,
      isShareRide: shareRide,
    });

    // Deduct dari wallet
    const paymentResult = await pay(
      finalPrice,
      `GonabRide - ${selectedVehicle.name}`,
      'ride'
    );

    if (paymentResult && response.data) {
      setBookingStatus('success');
      setBookingData(response.data);
      setTimeout(() => {
        setBookingStatus(null);
        navigate('/');
      }, 2500);
    } else {
      setBookingError('Pembayaran gagal');
      setBookingStatus('error');
    }
  } catch (error) {
    setBookingError(error.response?.data?.message || 'Pemesanan gagal');
    setBookingStatus('error');
  }
};
```

---

## 🍔 Update Food Ordering

Edit `src/screens/GonabFoodScreen.jsx`:

```javascript
const handleCheckout = async () => {
  if (cart.length === 0) return;

  const totalPrice = getTotalPrice();
  const deliveryFee = 10000;
  const finalTotal = totalPrice + deliveryFee;

  if (balance < finalTotal) {
    setPaymentError('Saldo tidak cukup');
    setPaymentStatus('error');
    return;
  }

  setPaymentStatus('processing');

  try {
    // Create order di backend
    const orderResponse = await apiClient.post('/orders', {
      restaurantId: 'restaurant-id', // Get dari selected restaurant
      items: cart.map((item) => ({
        foodItemId: item.id,
        quantity: item.qty,
        price: item.price,
      })),
      subtotal: totalPrice,
      deliveryFee: deliveryFee,
      totalPrice: finalTotal,
      deliveryAddress: 'User address from profile',
      deliveryLatitude: -6.2088,
      deliveryLongitude: 106.6753,
    });

    // Process payment
    const paymentResult = await pay(
      finalTotal,
      `GonabFood - Order #${orderResponse.data.id}`,
      'food'
    );

    if (paymentResult) {
      setPaymentStatus('success');
      setTimeout(() => {
        setCart([]);
        setPaymentStatus(null);
        navigate('/');
      }, 2500);
    }
  } catch (error) {
    setPaymentError(error.response?.data?.message || 'Pemesanan gagal');
    setPaymentStatus('error');
  }
};
```

---

## 📡 Midtrans Snap Integration

Update `index.html` untuk include Midtrans Snap:

```html
<head>
  <!-- ... existing head content ... -->
  <script src="https://app.sandbox.midtrans.com/snap/snap.js"></script>
</head>
```

Update payment completion handler:

```javascript
window.snapTransactionFinish = async (result) => {
  if (result.transaction_status === 'settlement') {
    // Payment successful
    try {
      // Check payment status di backend
      const response = await apiClient.get(
        `/payment/status/${result.order_id}`
      );
      if (response.data.status === 'success') {
        // Update wallet context
        showSuccess('Top-up berhasil!');
        // Refresh balance
        const balanceResponse = await apiClient.get('/wallet/balance');
        setBalance(balanceResponse.data.balance);
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
    }
  }
};
```

---

## 📊 Testing Checklist

- [ ] Backend running on port 3000
- [ ] PostgreSQL connected & migrations run
- [ ] Frontend .env configured with VITE_API_URL
- [ ] Authentication flow works (Firebase → JWT)
- [ ] Get balance endpoint working
- [ ] Top-up flow (initiate payment)
- [ ] Midtrans sandbox payment
- [ ] Transaction recorded in database
- [ ] Balance updated after payment
- [ ] Ride booking creates ride in DB
- [ ] Food ordering creates order in DB

---

## 🔧 Troubleshooting

### CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```

**Fix:** Backend CORS already configured. Check if:
- Backend running on correct port (3000)
- Frontend URL in CORS list

### JWT Token Invalid
```
401 Unauthorized
```

**Fix:**
- Verify token sent in Authorization header
- Check JWT_SECRET matches between auth.service.ts calls
- Token might be expired (24h default)

### Payment Not Showing
```
snap is not defined
```

**Fix:**
- Check Midtrans script loaded in index.html
- Verify Midtrans keys in .env
- Check browser console for errors

### Database Connection Failed
```
Error: connect ECONNREFUSED
```

**Fix:**
- Ensure PostgreSQL running
- Check DB credentials in .env
- Create database: `createdb gonab_db`

---

## 📚 API Reference Quick Links

### Complete API Docs
- See `BACKEND_SETUP.md` for full API documentation
- All endpoints in `/api/*` path

### Key Endpoints Used
- `POST /auth/verify` - Get JWT token
- `GET /wallet/balance` - Get balance
- `POST /payment/initiate` - Start payment
- `POST /rides` - Create ride
- `POST /orders` - Create food order
- `GET /transactions` - Get history

---

## ✅ Done! 

Your frontend is now connected to the backend with:
- ✅ Real payment system (Midtrans)
- ✅ Real wallet balance
- ✅ Real transaction history
- ✅ Real ride & food booking (database)

Next steps:
1. Test all flows
2. Add real-time tracking with WebSocket
3. Deploy to production

---

**Version:** 1.0.0  
**Last Updated:** March 5, 2026
