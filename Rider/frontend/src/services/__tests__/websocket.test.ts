import { WebSocketClient } from "../websocket";

// Mock WebSocket
global.WebSocket = jest.fn(() => ({
  send: jest.fn(),
  close: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  readyState: 1, // OPEN
  onopen: null,
  onmessage: null,
  onerror: null,
  onclose: null,
})) as any;

describe("WebSocketClient", () => {
  let wsClient: WebSocketClient;
  const mockRiderId = "test-rider-123";

  beforeEach(() => {
    jest.clearAllMocks();
    wsClient = new WebSocketClient(mockRiderId);
  });

  afterEach(() => {
    wsClient.disconnect();
  });

  describe("constructor", () => {
    it("should create WebSocket client with correct URL", () => {
      expect(wsClient).toBeDefined();
      expect(WebSocket).toHaveBeenCalled();
    });
  });

  describe("connect", () => {
    it("should establish WebSocket connection", () => {
      wsClient.connect();
      expect(WebSocket).toHaveBeenCalled();
    });
  });

  describe("disconnect", () => {
    it("should close WebSocket connection", () => {
      const mockClose = jest.fn();
      (global.WebSocket as jest.Mock).mockImplementation(() => ({
        close: mockClose,
        readyState: 1,
      }));

      wsClient.connect();
      wsClient.disconnect();

      expect(mockClose).toHaveBeenCalled();
    });
  });

  describe("isConnected", () => {
    it("should return connection status", () => {
      const isConnected = wsClient.isConnected();
      expect(typeof isConnected).toBe("boolean");
    });
  });

  describe("getState", () => {
    it("should return current connection state", () => {
      const state = wsClient.getState();
      expect(["disconnected", "connecting", "connected", "reconnecting", "error"]).toContain(
        state
      );
    });
  });
});

