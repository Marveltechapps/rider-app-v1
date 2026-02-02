import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import hpp from "hpp";

import { notFoundHandler } from "./middleware/not-found.js";
import { errorHandler } from "./middleware/error-handler.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import { sanitizeMongo, preventHPP } from "./middleware/validation.js";
import { requestLogger } from "./middleware/request-logger.js";
import { authenticate, AuthenticatedRequest } from "./middleware/authenticate.js";
import { webSocketServer } from "./modules/websocket/websocket.server.js";
import { authRouter } from "./modules/auth/auth.router.js";
import { riderRouter } from "./modules/delivery/rider.router.js";
import { orderRouter } from "./modules/orders/order.router.js";
import * as orderService from "./modules/orders/order.service.js";
import { payoutRouter } from "./modules/payouts/payout.router.js";
import { incidentRouter } from "./modules/incidents/incident.router.js";
import { operationsRouter } from "./modules/operations/operations.router.js";

export const createApp = () => {
  const app = express();

  // Enhanced security headers with Helmet
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
        },
      },
      hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true,
      },
      frameguard: { action: "deny" },
      noSniff: true,
      xssFilter: true,
    })
  );

  // CORS configuration with whitelist-based origins
  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(",").map((origin) => origin.trim())
    : ["http://localhost:3000", "http://localhost:19006", "exp://localhost:19000"];

  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) {
          return callback(null, true);
        }

        if (allowedOrigins.indexOf(origin) !== -1) {
          callback(null, true);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      },
      credentials: true,
      optionsSuccessStatus: 200,
    })
  );

  // Body parsing with size limits
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Security middleware
  app.use(sanitizeMongo); // Prevent MongoDB operator injection
  app.use(hpp()); // Prevent HTTP Parameter Pollution
  app.use(preventHPP); // Additional HPP protection

  // Request logging (before morgan for request ID)
  app.use(requestLogger);

  // Logging
  app.use(morgan("dev"));

  // Rate limiting (applied to all routes)
  app.use(apiLimiter);

  // Health check endpoint (excluded from rate limiting)
  app.get("/healthz", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // WebSocket health check endpoint
  app.get("/api/websocket/health", authenticate, async (_req: AuthenticatedRequest, res) => {
    try {
      const connections = webSocketServer.getConnectionCount();
      res.json({
        status: "ok",
        websocket: {
          connections,
          status: connections > 0 ? "active" : "inactive",
          endpoint: "/ws",
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error("[WebSocket Health] Error:", error);
      res.status(500).json({
        error: "Failed to check WebSocket health",
        code: "INTERNAL_ERROR",
      });
    }
  });

  // Diagnostics endpoint
  app.get("/api/diagnostics", authenticate, async (_req: AuthenticatedRequest, res) => {
    try {
      // Get all registered routes
      const routes: Array<{ method: string; path: string }> = [];
      app._router?.stack.forEach((middleware: any) => {
        if (middleware.route) {
          const methods = Object.keys(middleware.route.methods).map((m) => m.toUpperCase());
          methods.forEach((method) => {
            routes.push({ method, path: middleware.route.path });
          });
        } else if (middleware.name === "router") {
          // Handle sub-routers
          middleware.handle.stack.forEach((handler: any) => {
            if (handler.route) {
              const methods = Object.keys(handler.route.methods).map((m) => m.toUpperCase());
              methods.forEach((method) => {
                routes.push({ method, path: handler.route.path });
              });
            }
          });
        }
      });

      // Get WebSocket connection status
      const wsConnections = webSocketServer.getConnectionCount();

      // Get environment info (sanitized)
      const env = {
        NODE_ENV: process.env.NODE_ENV,
        PORT: process.env.PORT,
        // Don't expose sensitive info
      };

      res.json({
        status: "ok",
        timestamp: new Date().toISOString(),
        server: {
          uptime: process.uptime(),
          memory: {
            used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
            total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
          },
        },
        websocket: {
          connections: wsConnections,
          status: wsConnections > 0 ? "active" : "inactive",
        },
        routes: {
          count: routes.length,
          list: routes,
        },
        environment: env,
      });
    } catch (error) {
      console.error("[Diagnostics] Error:", error);
      res.status(500).json({
        error: "Failed to generate diagnostics",
        code: "INTERNAL_ERROR",
      });
    }
  });

  // Fix for /api/admin/orders route mismatch
  // Frontend calls /api/admin/orders but orderRouter is mounted at /api/orders
  // This creates a dedicated route at /api/admin/orders
  app.get("/api/admin/orders", authenticate, async (req: AuthenticatedRequest, res) => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized", code: "AUTH_FAILED" });
      return;
    }

    try {
      const filters: any = {
        riderId: req.user.id, // Only get orders for this rider
      };

      if (req.query.status) {
        filters.status = req.query.status as string;
      }

      if (req.query.warehouseCode) {
        filters.warehouseCode = req.query.warehouseCode as string;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

      const orders = await orderService.listOrders({ ...filters, limit });
      res.json({ orders, count: orders.length });
    } catch (error) {
      console.error("[API] Error fetching orders:", error);
      res.status(500).json({ error: "Failed to fetch orders", code: "INTERNAL_ERROR" });
    }
  });

  // API versioning - v1 routes
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/delivery", riderRouter);
  app.use("/api/v1/orders", orderRouter);
  app.use("/api/v1/payouts", payoutRouter);
  app.use("/api/v1/incidents", incidentRouter);
  app.use("/api/v1/operations", operationsRouter);

  // Legacy routes (backward compatibility) - redirect to v1
  app.use("/api/auth", authRouter);
  app.use("/api/delivery", riderRouter);
  app.use("/api/orders", orderRouter);
  app.use("/api/payouts", payoutRouter);
  app.use("/api/incidents", incidentRouter);
  app.use("/api/operations", operationsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

