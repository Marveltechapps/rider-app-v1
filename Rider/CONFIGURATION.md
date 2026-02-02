# Rider App Configuration Guide

This document describes all environment variables and configuration options for the Rider app.

## Backend Configuration

### Required Environment Variables

#### Database
- `MONGO_URI` (required): MongoDB connection string
  - Example: `mongodb+srv://user:pass@cluster.mongodb.net/rider-app?retryWrites=true&w=majority`
  - Default: Provided in `backend/src/config/env.ts`

#### Server
- `PORT` (optional): Server port number
  - Default: `5001`
  - Range: 1-65535

#### Authentication
- `JWT_SECRET` (required): Secret key for JWT token signing
  - Minimum length: 16 characters
  - **MUST be changed in production**
  - Default: `dev-insecure-secret-please-change` (development only)

#### OTP
- `OTP_EXPIRY_MINUTES` (optional): OTP expiration time in minutes
  - Default: `5`
  - Minimum: 1

#### CORS
- `ALLOWED_ORIGINS` (optional): Comma-separated list of allowed origins
  - Example: `http://localhost:3000,http://localhost:19006,exp://localhost:19000`
  - Default: `http://localhost:3000,http://localhost:19006,exp://localhost:19000`

#### Redis (Optional)
- `REDIS_URL` (optional): Redis connection URL for pub/sub
  - If not provided, WebSocket runs in single-server mode
  - Example: `redis://localhost:6379`

#### Environment
- `NODE_ENV` (optional): Environment mode
  - Values: `development`, `test`, `production`
  - Default: `development`

### Backend Environment File

Create a `.env` file in the `backend/` directory:

```env
NODE_ENV=development
PORT=5001
JWT_SECRET=your-secure-secret-key-min-16-chars
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/rider-app
OTP_EXPIRY_MINUTES=5
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:19006
REDIS_URL=redis://localhost:6379
```

## Frontend Configuration

### Expo Configuration

Configuration is set in `frontend/app.json` under `extra`:

```json
{
  "expo": {
    "extra": {
      "apiBaseUrl": "http://localhost:5001",
      "googleMapsApiKey": "your-api-key",
      "sentryDsn": "your-sentry-dsn"
    }
  }
}
```

### Environment Variables

- `EXPO_PUBLIC_API_BASE_URL` (optional): Backend API base URL
  - Default: `http://localhost:5001`
  - Used to construct API endpoints and WebSocket URLs

- `EXPO_PUBLIC_BYPASS_AUTH` (optional): Enable auth bypass (development only)
  - Values: `true`, `false`
  - Default: `false`
  - Only works when `__DEV__` is true

### WebSocket URL Derivation

The WebSocket URL is automatically derived from the API base URL:
- `http://` → `ws://`
- `https://` → `wss://`

Example:
- API: `http://localhost:5001` → WebSocket: `ws://localhost:5001/ws`
- API: `https://api.example.com` → WebSocket: `wss://api.example.com/ws`

## Environment-Specific Configuration

### Local Development

**Backend `.env`:**
```env
NODE_ENV=development
PORT=5001
JWT_SECRET=dev-secret-key-change-in-production
MONGO_URI=mongodb://localhost:27017/rider-app-dev
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:19006,exp://localhost:19000
```

**Frontend `app.json`:**
```json
{
  "extra": {
    "apiBaseUrl": "http://localhost:5001"
  }
}
```

### Production

**Backend `.env`:**
```env
NODE_ENV=production
PORT=5001
JWT_SECRET=<strong-secure-random-secret-min-32-chars>
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/rider-app-prod
ALLOWED_ORIGINS=https://app.example.com,https://rider.example.com
REDIS_URL=redis://redis.example.com:6379
```

**Frontend `app.json`:**
```json
{
  "extra": {
    "apiBaseUrl": "https://api.example.com"
  }
}
```

## Validation

The backend automatically validates environment configuration on startup:
- ✅ API URL format validation
- ✅ WebSocket URL derivation validation
- ✅ PORT range validation (1-65535)
- ✅ JWT_SECRET validation (must be changed in production)
- ✅ MongoDB URI validation

Errors are logged and the server will exit in production if critical errors are found.

## Configuration Checklist

### Before Deployment

- [ ] Set `NODE_ENV=production`
- [ ] Change `JWT_SECRET` to a secure random string (min 32 chars)
- [ ] Update `MONGO_URI` to production database
- [ ] Set `ALLOWED_ORIGINS` to production domains
- [ ] Configure `REDIS_URL` if using multi-server WebSocket
- [ ] Update frontend `apiBaseUrl` to production API URL
- [ ] Verify WebSocket URL derivation (http→ws, https→wss)
- [ ] Test all API endpoints
- [ ] Test WebSocket connection
- [ ] Verify CORS settings

## Troubleshooting

### "Route not found" Errors

1. Check that backend routes match frontend API calls
2. Verify route registration order in `app.ts`
3. Check CORS settings
4. Review request logs for actual path being called

### WebSocket Connection Failures

1. Verify WebSocket URL construction (check console logs)
2. Check that `/ws` endpoint is accessible
3. Verify `userId` and `userType` query parameters
4. Check firewall/proxy settings
5. Review WebSocket server logs

### Environment Validation Errors

1. Check `.env` file exists and is properly formatted
2. Verify all required variables are set
3. Check variable values meet requirements (e.g., JWT_SECRET length)
4. Review validation error messages in server logs

## Security Notes

- **Never commit `.env` files to version control**
- **Use strong, random secrets in production**
- **Restrict `ALLOWED_ORIGINS` to known domains**
- **Enable HTTPS/WSS in production**
- **Regularly rotate JWT_SECRET**

