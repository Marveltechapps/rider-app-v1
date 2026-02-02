/**
 * WebSocket Server Test Utilities
 * 
 * This file contains test utilities and examples for testing WebSocket functionality.
 * Run these tests manually or integrate with your test framework.
 */

import { WebSocket } from "ws";
import { webSocketService } from "./websocket.service.js";

/**
 * Test WebSocket connection
 */
export async function testWebSocketConnection(
  baseUrl: string = "ws://localhost:5001",
  riderId: string = "test-rider-123"
): Promise<boolean> {
  return new Promise((resolve) => {
    const url = `${baseUrl}/ws?userId=${riderId}&userType=rider`;
    console.log(`[Test] Connecting to: ${url}`);

    const ws = new WebSocket(url);

    const timeout = setTimeout(() => {
      console.error("[Test] Connection timeout");
      ws.close();
      resolve(false);
    }, 5000);

    ws.on("open", () => {
      console.log("[Test] ✅ WebSocket connected successfully");
      clearTimeout(timeout);
      ws.close();
      resolve(true);
    });

    ws.on("error", (error) => {
      console.error("[Test] ❌ WebSocket connection error:", error);
      clearTimeout(timeout);
      resolve(false);
    });

    ws.on("close", (code, reason) => {
      console.log(`[Test] Connection closed: ${code} - ${reason.toString()}`);
    });
  });
}

/**
 * Test WebSocket message receiving
 */
export async function testWebSocketMessage(
  baseUrl: string = "ws://localhost:5001",
  riderId: string = "test-rider-123"
): Promise<boolean> {
  return new Promise((resolve) => {
    const url = `${baseUrl}/ws?userId=${riderId}&userType=rider`;
    console.log(`[Test] Testing message receiving: ${url}`);

    const ws = new WebSocket(url);
    let messageReceived = false;

    const timeout = setTimeout(() => {
      console.error("[Test] Message test timeout");
      ws.close();
      resolve(messageReceived);
    }, 10000);

    ws.on("open", () => {
      console.log("[Test] ✅ Connected, waiting for messages...");
      
      // Send a test message after connection
      setTimeout(() => {
        // Simulate sending a notification
        webSocketService.notifyOrderAssignment(riderId, {
          orderId: "test-order-123",
          orderNumber: "ORD-001",
        });
      }, 1000);
    });

    ws.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log("[Test] ✅ Message received:", message);
        
        if (message.type === "order_assignment_update" || message.type === "connected") {
          messageReceived = true;
        }
      } catch (error) {
        console.error("[Test] Error parsing message:", error);
      }
    });

    ws.on("error", (error) => {
      console.error("[Test] ❌ Error:", error);
      clearTimeout(timeout);
      resolve(false);
    });

    ws.on("close", () => {
      clearTimeout(timeout);
      resolve(messageReceived);
    });
  });
}

/**
 * Test WebSocket ping/pong
 */
export async function testWebSocketPingPong(
  baseUrl: string = "ws://localhost:5001",
  riderId: string = "test-rider-123"
): Promise<boolean> {
  return new Promise((resolve) => {
    const url = `${baseUrl}/ws?userId=${riderId}&userType=rider`;
    console.log(`[Test] Testing ping/pong: ${url}`);

    const ws = new WebSocket(url);
    let pongReceived = false;

    const timeout = setTimeout(() => {
      console.error("[Test] Ping/pong test timeout");
      ws.close();
      resolve(pongReceived);
    }, 10000);

    ws.on("open", () => {
      console.log("[Test] ✅ Connected, sending ping...");
      
      // Send ping message
      ws.send(
        JSON.stringify({
          type: "ping",
          payload: {},
          timestamp: new Date().toISOString(),
        })
      );
    });

    ws.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log("[Test] Message received:", message.type);
        
        if (message.type === "pong") {
          console.log("[Test] ✅ Pong received!");
          pongReceived = true;
          clearTimeout(timeout);
          ws.close();
          resolve(true);
        }
      } catch (error) {
        console.error("[Test] Error parsing message:", error);
      }
    });

    ws.on("error", (error) => {
      console.error("[Test] ❌ Error:", error);
      clearTimeout(timeout);
      resolve(false);
    });

    ws.on("close", () => {
      clearTimeout(timeout);
      resolve(pongReceived);
    });
  });
}

/**
 * Run all WebSocket tests
 */
export async function runAllTests(baseUrl: string = "ws://localhost:5001") {
  console.log("🧪 Starting WebSocket tests...\n");
  
  const testRiderId = `test-rider-${Date.now()}`;
  
  console.log("Test 1: Connection Test");
  const connectionTest = await testWebSocketConnection(baseUrl, testRiderId);
  console.log(`Result: ${connectionTest ? "✅ PASS" : "❌ FAIL"}\n`);
  
  await new Promise((resolve) => setTimeout(resolve, 1000));
  
  console.log("Test 2: Message Test");
  const messageTest = await testWebSocketMessage(baseUrl, testRiderId);
  console.log(`Result: ${messageTest ? "✅ PASS" : "❌ FAIL"}\n`);
  
  await new Promise((resolve) => setTimeout(resolve, 1000));
  
  console.log("Test 3: Ping/Pong Test");
  const pingPongTest = await testWebSocketPingPong(baseUrl, testRiderId);
  console.log(`Result: ${pingPongTest ? "✅ PASS" : "❌ FAIL"}\n`);
  
  console.log("📊 Test Summary:");
  console.log(`  Connection: ${connectionTest ? "✅" : "❌"}`);
  console.log(`  Messages: ${messageTest ? "✅" : "❌"}`);
  console.log(`  Ping/Pong: ${pingPongTest ? "✅" : "❌"}`);
  
  return {
    connection: connectionTest,
    messages: messageTest,
    pingPong: pingPongTest,
    allPassed: connectionTest && messageTest && pingPongTest,
  };
}

// Allow running tests directly
if (require.main === module) {
  const baseUrl = process.env.WS_BASE_URL || "ws://localhost:5001";
  runAllTests(baseUrl)
    .then((results) => {
      process.exit(results.allPassed ? 0 : 1);
    })
    .catch((error) => {
      console.error("Test execution error:", error);
      process.exit(1);
    });
}

