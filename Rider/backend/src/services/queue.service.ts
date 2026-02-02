import amqp from "amqplib";
import { getRedisClient } from "../config/redis.js";

export interface QueueMessage {
  type: string;
  payload: unknown;
  timestamp: string;
  retryCount?: number;
}

export interface QueueOptions {
  durable?: boolean;
  persistent?: boolean;
  priority?: number;
  delay?: number; // Delay in milliseconds
}

/**
 * Message queue service supporting both RabbitMQ and Redis-based queues
 */
export class QueueService {
  private rabbitmqConnection: any = null;
  private rabbitmqChannel: any = null;
  private redisClient: ReturnType<typeof getRedisClient>;
  private useRabbitMQ: boolean = false;

  constructor() {
    this.redisClient = getRedisClient();
  }

  /**
   * Initialize queue service (prefer RabbitMQ if available, fallback to Redis)
   */
  async initialize(): Promise<void> {
    const rabbitmqUrl = process.env.RABBITMQ_URL;
    
    if (rabbitmqUrl) {
      try {
        this.rabbitmqConnection = await amqp.connect(rabbitmqUrl);
        this.rabbitmqChannel = await (this.rabbitmqConnection as any).createChannel();
        this.useRabbitMQ = true;
        console.log("✅ RabbitMQ connected");
      } catch (error) {
        console.warn("[Queue] RabbitMQ connection failed, falling back to Redis:", error);
        this.useRabbitMQ = false;
      }
    } else {
      console.log("[Queue] Using Redis for message queue");
      this.useRabbitMQ = false;
    }
  }

  /**
   * Publish message to queue
   */
  async publish(
    queueName: string,
    message: QueueMessage,
    options?: QueueOptions
  ): Promise<boolean> {
    if (this.useRabbitMQ && this.rabbitmqChannel) {
      return this.publishToRabbitMQ(queueName, message, options);
    } else {
      return this.publishToRedis(queueName, message, options);
    }
  }

  /**
   * Consume messages from queue
   */
  async consume(
    queueName: string,
    handler: (message: QueueMessage) => Promise<void>,
    options?: { prefetch?: number }
  ): Promise<void> {
    if (this.useRabbitMQ && this.rabbitmqChannel) {
      await this.consumeFromRabbitMQ(queueName, handler, options);
    } else {
      await this.consumeFromRedis(queueName, handler);
    }
  }

  private async publishToRabbitMQ(
    queueName: string,
    message: QueueMessage,
    options?: QueueOptions
  ): Promise<boolean> {
    if (!this.rabbitmqChannel) {
      throw new Error("RabbitMQ channel not initialized");
    }

    try {
      await this.rabbitmqChannel.assertQueue(queueName, {
        durable: options?.durable ?? true,
      });

      const sent = this.rabbitmqChannel.sendToQueue(
        queueName,
        Buffer.from(JSON.stringify(message)),
        {
          persistent: options?.persistent ?? true,
          priority: options?.priority,
        }
      );

      return sent;
    } catch (error) {
      console.error(`[Queue] Error publishing to RabbitMQ queue ${queueName}:`, error);
      return false;
    }
  }

  private async publishToRedis(
    queueName: string,
    message: QueueMessage,
    options?: QueueOptions
  ): Promise<boolean> {
    try {
      const key = `queue:${queueName}`;
      const serialized = JSON.stringify(message);

      if (options?.delay) {
        // Use Redis delayed queue (sorted set with score = timestamp)
        const score = Date.now() + options.delay;
        await this.redisClient.zadd(`queue:${queueName}:delayed`, score, serialized);
      } else {
        // Use Redis list for immediate queue
        await this.redisClient.lpush(key, serialized);
      }

      return true;
    } catch (error) {
      console.error(`[Queue] Error publishing to Redis queue ${queueName}:`, error);
      return false;
    }
  }

  private async consumeFromRabbitMQ(
    queueName: string,
    handler: (message: QueueMessage) => Promise<void>,
    options?: { prefetch?: number }
  ): Promise<void> {
    if (!this.rabbitmqChannel) {
      throw new Error("RabbitMQ channel not initialized");
    }

    await this.rabbitmqChannel.assertQueue(queueName, { durable: true });

    if (options?.prefetch) {
      await this.rabbitmqChannel.prefetch(options.prefetch);
    }

    await this.rabbitmqChannel.consume(queueName, async (msg: any) => {
      if (!msg) {
        return;
      }

      try {
        const message = JSON.parse(msg.content.toString()) as QueueMessage;
        await handler(message);
        this.rabbitmqChannel?.ack(msg);
      } catch (error) {
        console.error(`[Queue] Error processing message from ${queueName}:`, error);
        // Nack and requeue on error
        this.rabbitmqChannel?.nack(msg, false, true);
      }
    });

    console.log(`[Queue] Consuming from RabbitMQ queue: ${queueName}`);
  }

  private async consumeFromRedis(
    queueName: string,
    handler: (message: QueueMessage) => Promise<void>
  ): Promise<void> {
    const key = `queue:${queueName}`;

    // Process delayed messages
    setInterval(async () => {
      try {
        const now = Date.now();
        const delayedKey = `queue:${queueName}:delayed`;
        const messages = await this.redisClient.zrangebyscore(
          delayedKey,
          0,
          now,
          "LIMIT",
          0,
          10
        );

        for (const messageStr of messages) {
          await this.redisClient.zrem(delayedKey, messageStr);
          await this.redisClient.lpush(key, messageStr);
        }
      } catch (error) {
        console.error(`[Queue] Error processing delayed messages:`, error);
      }
    }, 1000); // Check every second

    // Consume messages
    const consumeLoop = async () => {
      try {
        const messageStr = await this.redisClient.brpop(key, 5); // Blocking pop with 5s timeout

        if (messageStr && messageStr.length >= 2) {
          const message = JSON.parse(messageStr[1]) as QueueMessage;
          try {
            await handler(message);
          } catch (error) {
            console.error(`[Queue] Error processing message:`, error);
            // Requeue with retry count
            message.retryCount = (message.retryCount || 0) + 1;
            if (message.retryCount < 3) {
              await this.redisClient.lpush(key, JSON.stringify(message));
            }
          }
        }
      } catch (error) {
        console.error(`[Queue] Error consuming from Redis queue ${queueName}:`, error);
      }

      // Continue consuming
      setImmediate(consumeLoop);
    };

    consumeLoop();
    console.log(`[Queue] Consuming from Redis queue: ${queueName}`);
  }

  /**
   * Get queue length
   */
  async getQueueLength(queueName: string): Promise<number> {
    if (this.useRabbitMQ && this.rabbitmqChannel) {
      const queue = await this.rabbitmqChannel.checkQueue(queueName);
      return queue.messageCount;
    } else {
      return await this.redisClient.llen(`queue:${queueName}`);
    }
  }

  /**
   * Purge queue
   */
  async purgeQueue(queueName: string): Promise<void> {
    if (this.useRabbitMQ && this.rabbitmqChannel) {
      await this.rabbitmqChannel.purgeQueue(queueName);
    } else {
      await this.redisClient.del(`queue:${queueName}`);
      await this.redisClient.del(`queue:${queueName}:delayed`);
    }
  }

  /**
   * Shutdown queue service
   */
  async shutdown(): Promise<void> {
    if (this.rabbitmqChannel) {
      await this.rabbitmqChannel.close();
      this.rabbitmqChannel = null;
    }

    if (this.rabbitmqConnection) {
      await (this.rabbitmqConnection as any).close();
      this.rabbitmqConnection = null;
    }

    console.log("✅ Queue service shut down");
  }
}

// Export singleton instance
export const queueService = new QueueService();

