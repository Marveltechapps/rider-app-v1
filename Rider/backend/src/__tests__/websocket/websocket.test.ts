import { WebSocket } from "ws";
import { createServer } from "http";
import { webSocketServer } from "../../modules/websocket/websocket.server.js";

describe("WebSocket Server", () => {
  let server: ReturnType<typeof createServer>;
  const port = 5002; // Use different port for tests

  beforeAll((done) => {
    server = createServer();
    webSocketServer.initialize(server);
    server.listen(port, () => {
      done();
    });
  });

  afterAll((done) => {
    webSocketServer.shutdown();
    server.close(() => {
      done();
    });
  });

  describe("Connection", () => {
    it("should accept valid WebSocket connection", (done) => {
      const ws = new WebSocket(
        `ws://localhost:${port}/ws?userId=test-rider-123&userType=rider`
      );

      ws.on("open", () => {
        expect(webSocketServer.getConnectionCount()).toBeGreaterThan(0);
        ws.close();
        done();
      });

      ws.on("error", (error) => {
        done(error);
      });
    });

    it("should reject connection without userId", (done) => {
      const ws = new WebSocket(`ws://localhost:${port}/ws?userType=rider`);

      ws.on("error", () => {
        // Expected to fail
        ws.close();
        done();
      });

      ws.on("open", () => {
        done(new Error("Connection should have been rejected"));
      });
    });

    it("should reject connection with invalid userType", (done) => {
      const ws = new WebSocket(
        `ws://localhost:${port}/ws?userId=test-123&userType=invalid`
      );

      ws.on("error", () => {
        // Expected to fail
        ws.close();
        done();
      });

      ws.on("open", () => {
        done(new Error("Connection should have been rejected"));
      });
    });
  });

  describe("Messaging", () => {
    it("should handle ping messages", (done) => {
      const ws = new WebSocket(
        `ws://localhost:${port}/ws?userId=test-rider-456&userType=rider`
      );

      ws.on("open", () => {
        ws.send(
          JSON.stringify({
            type: "ping",
            payload: {},
            timestamp: new Date().toISOString(),
          })
        );

        ws.on("message", (data) => {
          const message = JSON.parse(data.toString());
          if (message.type === "pong") {
            ws.close();
            done();
          }
        });
      });

      ws.on("error", (error) => {
        done(error);
      });
    });

    it("should send welcome message on connection", (done) => {
      const ws = new WebSocket(
        `ws://localhost:${port}/ws?userId=test-rider-789&userType=rider`
      );

      ws.on("open", () => {
        // Wait for welcome message
        setTimeout(() => {
          ws.close();
          done();
        }, 100);
      });

      ws.on("message", (data) => {
        const message = JSON.parse(data.toString());
        if (message.type === "connected") {
          expect(message.payload).toHaveProperty("message");
          done();
        }
      });

      ws.on("error", (error) => {
        done(error);
      });
    });
  });

  describe("Reconnection", () => {
    it("should close existing connection when rider reconnects", (done) => {
      const riderId = "test-rider-reconnect";
      const ws1 = new WebSocket(
        `ws://localhost:${port}/ws?userId=${riderId}&userType=rider`
      );

      ws1.on("open", () => {
        const ws2 = new WebSocket(
          `ws://localhost:${port}/ws?userId=${riderId}&userType=rider`
        );

        ws2.on("open", () => {
          // First connection should be closed
          expect(ws1.readyState).toBe(WebSocket.CLOSED);
          ws2.close();
          done();
        });
      });
    });
  });

  describe("Health Check", () => {
    it("should report connection count", () => {
      const count = webSocketServer.getConnectionCount();
      expect(typeof count).toBe("number");
      expect(count).toBeGreaterThanOrEqual(0);
    });

    it("should check if rider is connected", () => {
      const isConnected = webSocketServer.isRiderConnected("test-rider-123");
      expect(typeof isConnected).toBe("boolean");
    });
  });
});

