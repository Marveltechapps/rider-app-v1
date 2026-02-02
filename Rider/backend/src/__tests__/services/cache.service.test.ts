import { cacheService } from "../../services/cache.service.js";

// Mock Redis client
jest.mock("../../config/redis.js", () => ({
  getRedisClient: jest.fn(() => ({
    get: jest.fn(),
    setex: jest.fn(),
    del: jest.fn(),
    keys: jest.fn(),
    exists: jest.fn(),
    incrby: jest.fn(),
    expire: jest.fn(),
    info: jest.fn(),
    dbsize: jest.fn(),
    lpush: jest.fn(),
    brpop: jest.fn(),
    zadd: jest.fn(),
    zrangebyscore: jest.fn(),
    zrem: jest.fn(),
    llen: jest.fn(),
  })),
}));

describe("Cache Service", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("get", () => {
    it("should return cached value", async () => {
      const { getRedisClient } = require("../../config/redis.js");
      const mockClient = getRedisClient();
      mockClient.get.mockResolvedValue(JSON.stringify({ test: "value" }));

      const result = await cacheService.get("test-key");
      expect(result).toEqual({ test: "value" });
    });

    it("should return null for non-existent key", async () => {
      const { getRedisClient } = require("../../config/redis.js");
      const mockClient = getRedisClient();
      mockClient.get.mockResolvedValue(null);

      const result = await cacheService.get("non-existent");
      expect(result).toBeNull();
    });
  });

  describe("set", () => {
    it("should set value in cache", async () => {
      const { getRedisClient } = require("../../config/redis.js");
      const mockClient = getRedisClient();
      mockClient.setex.mockResolvedValue("OK");

      const result = await cacheService.set("test-key", { test: "value" });
      expect(result).toBe(true);
      expect(mockClient.setex).toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("should delete key from cache", async () => {
      const { getRedisClient } = require("../../config/redis.js");
      const mockClient = getRedisClient();
      mockClient.del.mockResolvedValue(1);

      const result = await cacheService.delete("test-key");
      expect(result).toBe(true);
      expect(mockClient.del).toHaveBeenCalledWith("test-key");
    });
  });
});

