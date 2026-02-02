# Rider App

A standalone rider application extracted from the instant-commerce-platform, with dedicated frontend and backend.

## Structure

```
Rider/
├── frontend/          # React Native Expo rider app
└── backend/           # Express.js backend API
```

## Backend Setup

### Prerequisites

- Node.js 18+ 
- MongoDB Atlas account (or local MongoDB)

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update the `.env` file with your MongoDB connection string and JWT secret.

### Running the Backend

Development mode:
```bash
npm run dev
```

Build and run production:
```bash
npm run build
npm start
```

The backend will run on `http://localhost:5001` by default.

## Frontend Setup

### Prerequisites

- Node.js 18+
- Expo CLI
- iOS Simulator / Android Emulator / Physical device

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Update the API base URL in `app.json` or environment variables:
```json
{
  "extra": {
    "apiBaseUrl": "http://localhost:5001"
  }
}
```

### Running the Frontend

```bash
npm start
```

Then press:
- `i` for iOS simulator
- `a` for Android emulator
- Scan QR code with Expo Go app on your phone

## API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP to phone number
- `POST /api/auth/verify-otp` - Verify OTP and login
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user profile

### Rider Profile
- `GET /api/delivery/riders/:riderId` - Get rider profile
- `PATCH /api/delivery/riders/:riderId` - Update rider profile
- `GET /api/delivery/riders/:riderId/stats` - Get rider statistics
- `POST /api/delivery/riders/:riderId/documents` - Upload document
- `POST /api/delivery/riders/:riderId/location` - Update location
- `POST /api/delivery/riders/:riderId/shift/start` - Start shift
- `POST /api/delivery/riders/:riderId/shift/end` - End shift
- `POST /api/delivery/riders/:riderId/availability` - Set availability

### Orders
- `GET /api/admin/orders` - Get orders assigned to rider (filtered by riderId)
- `GET /api/orders/:orderId` - Get order details
- `POST /api/orders/:orderId/pick` - Mark order as picked
- `POST /api/orders/:orderId/out-for-delivery` - Mark order as out for delivery
- `POST /api/orders/:orderId/deliver` - Mark order as delivered

### Payouts
- `GET /api/payouts` - Get rider payouts
- `GET /api/payouts/:id` - Get payout by ID
- `POST /api/payouts/request` - Create payout request
- `GET /api/payouts/statement` - Get payout statement for period

### Incidents
- `GET /api/incidents` - Get rider incidents
- `GET /api/incidents/:id` - Get incident by ID
- `POST /api/incidents` - Create incident

## Notes

- All endpoints except `/api/auth/send-otp` and `/api/auth/verify-otp` require authentication
- Authentication is done via Bearer token in the Authorization header
- The backend only includes endpoints needed for the rider app functionality

