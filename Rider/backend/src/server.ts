import { createServer } from "node:http";

import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { validateEnvironment } from "./config/env-validator.js";
import { connectDatabase } from "./config/database.js";
import { webSocketServer } from "./modules/websocket/websocket.server.js";
import { queueService } from "./services/queue.service.js";
import { orderAssignmentWorker } from "./workers/orderAssignment.worker.js";
import { notificationWorker } from "./workers/notification.worker.js";
import { disconnectRedis } from "./config/redis.js";

const startServer = async () => {
  try {
    // Validate environment configuration
    validateEnvironment();

    // Connect to MongoDB Atlas
    await connectDatabase();

    // Initialize message queue service
    await queueService.initialize();

    // Start background workers
    await orderAssignmentWorker.start();
    await notificationWorker.start();

    const app = createApp();
    const server = createServer(app);

    // Initialize WebSocket server
    webSocketServer.initialize(server);

    server.listen(env.PORT, () => {
      console.log(`🚀 Rider API listening on http://localhost:${env.PORT}`);
      console.log(`📦 Environment: ${env.NODE_ENV}`);
      console.log(`🗄️  MongoDB Atlas: Connected`);
      console.log(`🔌 WebSocket server ready at ws://localhost:${env.PORT}/ws`);
    });

    // Graceful shutdown
    const shutdown = async () => {
      console.log("Shutdown signal received: closing servers");
      
      // Stop workers
      orderAssignmentWorker.stop();
      notificationWorker.stop();
      
      // Shutdown queue service
      await queueService.shutdown();
      
      // Shutdown WebSocket server
      webSocketServer.shutdown();
      
      // Disconnect Redis
      await disconnectRedis();
      
      // Close HTTP server
      server.close(() => {
        console.log("HTTP server closed");
        process.exit(0);
      });
    };

    process.on("SIGTERM", shutdown);
    process.on("SIGINT", shutdown);
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

