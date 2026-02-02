import request from "supertest";
import { createApp } from "../../app.js";
import { authenticate } from "../../middleware/authenticate.js";

// Mock authentication middleware
jest.mock("../../middleware/authenticate.js", () => ({
  authenticate: (req: any, res: any, next: any) => {
    req.user = { id: "test-rider-123", phoneNumber: "+1234567890" };
    next();
  },
}));

// Mock order service
jest.mock("../../modules/orders/order.service.js", () => ({
  getOrderById: jest.fn(),
  listOrders: jest.fn(),
  markOrderPicked: jest.fn(),
  markOrderOutForDelivery: jest.fn(),
  markOrderDelivered: jest.fn(),
  acceptOrder: jest.fn(),
  rejectOrder: jest.fn(),
}));

describe("Order Routes", () => {
  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    app = createApp();
    jest.clearAllMocks();
  });

  describe("GET /api/admin/orders", () => {
    it("should return 200 with orders list", async () => {
      const { listOrders } = await import("../../modules/orders/order.service.js");
      (listOrders as jest.Mock).mockResolvedValue([
        { _id: "order-1", status: "assigned" },
        { _id: "order-2", status: "picked" },
      ]);

      const response = await request(app)
        .get("/api/admin/orders")
        .expect(200);

      expect(response.body).toHaveProperty("orders");
      expect(response.body).toHaveProperty("count");
      expect(Array.isArray(response.body.orders)).toBe(true);
    });

    it("should return 401 when not authenticated", async () => {
      // Create app without auth middleware for this test
      const appNoAuth = createApp();
      // Remove auth from this specific route for test
      const response = await request(appNoAuth)
        .get("/api/admin/orders")
        .expect(401);

      expect(response.body).toHaveProperty("error");
      expect(response.body).toHaveProperty("code", "AUTH_FAILED");
    });

    it("should filter by status query parameter", async () => {
      const { listOrders } = await import("../../modules/orders/order.service.js");
      (listOrders as jest.Mock).mockResolvedValue([
        { _id: "order-1", status: "assigned" },
      ]);

      await request(app)
        .get("/api/admin/orders?status=assigned")
        .expect(200);

      expect(listOrders).toHaveBeenCalledWith(
        expect.objectContaining({ status: "assigned", riderId: "test-rider-123" })
      );
    });
  });

  describe("GET /api/orders/:orderId", () => {
    it("should return 200 with order details", async () => {
      const { getOrderById } = await import("../../modules/orders/order.service.js");
      (getOrderById as jest.Mock).mockResolvedValue({
        _id: "order-1",
        status: "assigned",
        riderAssignment: { riderId: "test-rider-123" },
      });

      const response = await request(app)
        .get("/api/orders/order-1")
        .expect(200);

      expect(response.body).toHaveProperty("order");
      expect(response.body.order._id).toBe("order-1");
    });

    it("should return 404 when order not found", async () => {
      const { getOrderById } = await import("../../modules/orders/order.service.js");
      (getOrderById as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .get("/api/orders/non-existent")
        .expect(404);

      expect(response.body).toHaveProperty("error", "Order not found");
    });

    it("should return 403 when rider doesn't own the order", async () => {
      const { getOrderById } = await import("../../modules/orders/order.service.js");
      (getOrderById as jest.Mock).mockResolvedValue({
        _id: "order-1",
        riderAssignment: { riderId: "other-rider" },
      });

      const response = await request(app)
        .get("/api/orders/order-1")
        .expect(403);

      expect(response.body).toHaveProperty("error", "Access denied");
    });
  });

  describe("POST /api/orders/:orderId/accept", () => {
    it("should return 200 when order is accepted", async () => {
      const { acceptOrder } = await import("../../modules/orders/order.service.js");
      (acceptOrder as jest.Mock).mockResolvedValue({
        _id: "order-1",
        status: "assigned",
        riderAssignment: { acceptedAt: new Date() },
      });

      const response = await request(app)
        .post("/api/orders/order-1/accept")
        .expect(200);

      expect(response.body).toHaveProperty("order");
    });

    it("should return 404 when order not found", async () => {
      const { acceptOrder } = await import("../../modules/orders/order.service.js");
      (acceptOrder as jest.Mock).mockResolvedValue(null);

      const response = await request(app)
        .post("/api/orders/non-existent/accept")
        .expect(404);

      expect(response.body).toHaveProperty("error", "Order not found");
    });
  });

  describe("POST /api/orders/:orderId/pick", () => {
    it("should return 200 when order is picked", async () => {
      const { markOrderPicked } = await import("../../modules/orders/order.service.js");
      (markOrderPicked as jest.Mock).mockResolvedValue({
        _id: "order-1",
        status: "picked",
      });

      const response = await request(app)
        .post("/api/orders/order-1/pick")
        .expect(200);

      expect(response.body).toHaveProperty("order");
    });

    it("should return 400 when order cannot be picked", async () => {
      const { markOrderPicked } = await import("../../modules/orders/order.service.js");
      (markOrderPicked as jest.Mock).mockRejectedValue(
        new Error("Order cannot be picked. Current status: delivered")
      );

      const response = await request(app)
        .post("/api/orders/order-1/pick")
        .expect(400);

      expect(response.body).toHaveProperty("error");
    });
  });

  describe("Error Handling", () => {
    it("should return 500 with error code on internal error", async () => {
      const { listOrders } = await import("../../modules/orders/order.service.js");
      (listOrders as jest.Mock).mockRejectedValue(new Error("Database error"));

      const response = await request(app)
        .get("/api/admin/orders")
        .expect(500);

      expect(response.body).toHaveProperty("error");
      expect(response.body).toHaveProperty("code", "INTERNAL_ERROR");
      expect(response.body).toHaveProperty("path");
    });
  });
});

