# API Routes Inventory

This document maps all frontend API calls to backend route definitions and identifies mismatches.

## Route Mapping

### ✅ Matched Routes

#### Authentication Routes
| Frontend Call | Backend Route | Method | Status |
|-------------|--------------|--------|--------|
| `/api/auth/send-otp` | `/api/auth/send-otp` | POST | ✅ Match |
| `/api/auth/verify-otp` | `/api/auth/verify-otp` | POST | ✅ Match |
| `/api/auth/refresh-token` | `/api/auth/refresh-token` | POST | ✅ Match |
| `/api/auth/logout` | `/api/auth/logout` | POST | ✅ Match |
| `/api/auth/me` | `/api/auth/me` | GET | ✅ Match |

#### Order Routes
| Frontend Call | Backend Route | Method | Status |
|-------------|--------------|--------|--------|
| `/api/admin/orders` | `/api/admin/orders` (fixed in app.ts) | GET | ✅ Fixed |
| `/api/orders/:orderId` | `/api/orders/orders/:orderId` | GET | ⚠️ Path issue |
| `/api/orders/:orderId/accept` | `/api/orders/orders/:orderId/accept` | POST | ⚠️ Path issue |
| `/api/orders/:orderId/reject` | `/api/orders/orders/:orderId/reject` | POST | ⚠️ Path issue |
| `/api/orders/:orderId/pick` | `/api/orders/orders/:orderId/pick` | POST | ⚠️ Path issue |
| `/api/orders/:orderId/out-for-delivery` | `/api/orders/orders/:orderId/out-for-delivery` | POST | ⚠️ Path issue |
| `/api/orders/:orderId/deliver` | `/api/orders/orders/:orderId/deliver` | POST | ⚠️ Path issue |

**Note**: The order router defines routes like `/orders/:orderId` but is mounted at `/api/orders`, creating `/api/orders/orders/:orderId`. This is a path duplication issue.

#### Rider/Delivery Routes
| Frontend Call | Backend Route | Method | Status |
|-------------|--------------|--------|--------|
| `/api/delivery/riders/:riderId` | `/api/delivery/riders/:riderId` | GET | ✅ Match |
| `/api/delivery/riders/:riderId` | `/api/delivery/riders/:riderId` | PATCH | ✅ Match |
| `/api/delivery/riders/:riderId/location` | `/api/delivery/riders/:riderId/location` | POST | ✅ Match |
| `/api/delivery/riders/:riderId/stats` | `/api/delivery/riders/:riderId/stats` | GET | ✅ Match |
| `/api/delivery/riders/:riderId/documents` | `/api/delivery/riders/:riderId/documents` | POST | ✅ Match |
| `/api/delivery/riders/:riderId/availability` | `/api/delivery/riders/:riderId/availability` | POST | ✅ Match |
| `/api/delivery/riders/:riderId/shift/start` | `/api/delivery/riders/:riderId/shift/start` | POST | ✅ Match |
| `/api/delivery/riders/:riderId/shift/end` | `/api/delivery/riders/:riderId/shift/end` | POST | ✅ Match |

#### Payout Routes
| Frontend Call | Backend Route | Method | Status |
|-------------|--------------|--------|--------|
| `/api/payouts` | `/api/payouts` | GET | ✅ Match |
| `/api/payouts/:payoutId` | `/api/payouts/:id` | GET | ⚠️ Param name mismatch |
| `/api/payouts/request` | `/api/payouts/request` | POST | ✅ Match |
| `/api/payouts/statement` | `/api/payouts/statement` | GET | ✅ Match |
| `/api/payouts/instant` | ❌ Not found | POST | ❌ Missing |

#### Incident Routes
| Frontend Call | Backend Route | Method | Status |
|-------------|--------------|--------|--------|
| `/api/incidents` | `/api/incidents` | POST | ✅ Match |
| `/api/incidents` | `/api/incidents` | GET | ✅ Match |
| `/api/incidents/:incidentId` | `/api/incidents/:id` | GET | ⚠️ Param name mismatch |

#### Operations Routes
| Frontend Call | Backend Route | Method | Status |
|-------------|--------------|--------|--------|
| `/api/operations/inventory` | `/api/operations/operations/inventory` | GET | ⚠️ Path duplication |
| `/api/operations/inventory/:id` | `/api/operations/operations/inventory/:id` | GET | ⚠️ Path duplication |
| `/api/operations/inventory/:id` | `/api/operations/operations/inventory/:id` | PATCH | ⚠️ Path duplication |
| `/api/operations/fulfillment` | `/api/operations/operations/fulfillment` | GET | ⚠️ Path duplication |
| `/api/operations/fulfillment/:id/advance` | `/api/operations/operations/fulfillment/:id/advance` | POST | ⚠️ Path duplication |
| `/api/operations/warehouses` | `/api/operations/operations/warehouses` | GET | ⚠️ Path duplication |

**Note**: Operations router defines routes like `/operations/inventory` but is mounted at `/api/operations`, creating `/api/operations/operations/inventory`. This is a path duplication issue.

### ❌ Missing Backend Routes

The following frontend API calls have no corresponding backend routes:

#### Gamification Routes
- `/api/gamification/badges` (GET)
- `/api/gamification/achievements` (GET)
- `/api/gamification/leaderboard` (GET)
- `/api/gamification/level` (GET)
- `/api/gamification/challenges` (GET)
- `/api/gamification/streak` (GET)
- `/api/gamification/achievements/:achievementId/share` (POST)

#### Smart Suggestions Routes
- `/api/smart/shift-suggestions` (GET)
- `/api/smart/demand-forecast` (GET)
- `/api/smart/earnings-prediction` (POST)
- `/api/smart/best-time` (GET)
- `/api/smart/zone-recommendations` (POST)

#### Notification Routes
- `/api/notifications/register` (POST)

#### Call Service Routes
- `/api/calls/request-masked-number` (POST)
- `/api/calls/log` (POST)
- `/api/calls/logs` (GET)

#### Analytics Routes
- `/api/analytics/heatmap` (GET)

#### Earnings Routes
- `/api/earnings/advanced` (GET)

#### Support Routes
- `/api/support/chat/history` (GET)
- `/api/support/chat/updates` (GET)
- `/api/support/chat/send` (POST)

#### Payout Routes
- `/api/payouts/instant` (POST)

## Issues Summary

### Critical Issues (Route Not Found)
1. **Order Routes Path Duplication**: Routes defined as `/orders/:orderId` in router but mounted at `/api/orders` creates `/api/orders/orders/:orderId`
2. **Operations Routes Path Duplication**: Routes defined as `/operations/inventory` in router but mounted at `/api/operations` creates `/api/operations/operations/inventory`
3. **Missing Routes**: Multiple frontend calls have no backend implementation (gamification, smart suggestions, notifications, calls, analytics, earnings, support chat, instant payout)

### Medium Issues
1. **Parameter Name Mismatches**: Some routes use `:id` in backend but frontend expects `:payoutId` or `:incidentId`
2. **Route Ordering**: Need to ensure specific routes are registered before generic ones

### Recommendations

1. **Fix Path Duplication**: 
   - Remove `/orders` prefix from order router routes (already have `/api/orders` mount)
   - Remove `/operations` prefix from operations router routes (already have `/api/operations` mount)

2. **Implement Missing Routes**: 
   - Either implement backend routes for missing endpoints
   - Or remove/disable frontend calls to non-existent routes
   - Add feature flags to disable unimplemented features

3. **Standardize Parameter Names**: 
   - Use consistent parameter names (`:id` vs `:payoutId`, etc.)

4. **Add Route Validation**: 
   - Add startup check to validate all registered routes
   - Add tests to ensure frontend-backend route alignment

## WebSocket Routes

| Frontend Connection | Backend Endpoint | Status |
|-------------------|-----------------|--------|
| `ws://host/ws?userId=:riderId&userType=rider` | `/ws` | ✅ Match |

## Next Steps

1. Fix order router path duplication
2. Fix operations router path duplication
3. Document which missing routes are intentional (future features) vs bugs
4. Add route validation middleware
5. Create automated tests for route matching

