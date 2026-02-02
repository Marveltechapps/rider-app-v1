import { database } from './database';
import { DBOrder } from './schema';
import { Order } from '../services/orderService';

class OrderRepository {
  /**
   * Save order to local database
   */
  async saveOrder(order: Order): Promise<void> {
    const db = database.getDatabase();
    
    const dbOrder: Omit<DBOrder, 'syncStatus' | 'lastSyncAt'> = {
      id: order._id,
      orderNumber: order.orderNumber,
      customerPhoneNumber: order.customerPhoneNumber,
      warehouseCode: order.warehouseCode,
      items: JSON.stringify(order.items),
      delivery: JSON.stringify(order.delivery),
      payment: JSON.stringify(order.payment),
      pricing: JSON.stringify(order.pricing),
      status: order.status,
      riderAssignment: order.riderAssignment ? JSON.stringify(order.riderAssignment) : null,
      timeline: JSON.stringify(order.timeline),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };

    await db.runAsync(
      `INSERT OR REPLACE INTO orders 
       (id, orderNumber, customerPhoneNumber, warehouseCode, items, delivery, payment, pricing, 
        status, riderAssignment, timeline, createdAt, updatedAt, syncStatus, lastSyncAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', datetime('now'))`,
      [
        dbOrder.id,
        dbOrder.orderNumber,
        dbOrder.customerPhoneNumber,
        dbOrder.warehouseCode,
        dbOrder.items,
        dbOrder.delivery,
        dbOrder.payment,
        dbOrder.pricing,
        dbOrder.status,
        dbOrder.riderAssignment,
        dbOrder.timeline,
        dbOrder.createdAt,
        dbOrder.updatedAt,
      ]
    );
  }

  /**
   * Save multiple orders
   */
  async saveOrders(orders: Order[]): Promise<void> {
    for (const order of orders) {
      await this.saveOrder(order);
    }
  }

  /**
   * Get order by ID
   */
  async getOrder(orderId: string): Promise<Order | null> {
    const db = database.getDatabase();
    const result = await db.getFirstAsync<DBOrder>(
      'SELECT * FROM orders WHERE id = ?',
      [orderId]
    );

    if (!result) return null;

    return this.mapToOrder(result);
  }

  /**
   * Get all orders
   */
  async getAllOrders(): Promise<Order[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<DBOrder>(
      'SELECT * FROM orders ORDER BY createdAt DESC'
    );

    return results.map((r) => this.mapToOrder(r));
  }

  /**
   * Get orders by status
   */
  async getOrdersByStatus(status: string): Promise<Order[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<DBOrder>(
      'SELECT * FROM orders WHERE status = ? ORDER BY createdAt DESC',
      [status]
    );

    return results.map((r) => this.mapToOrder(r));
  }

  /**
   * Get active orders (not delivered or cancelled)
   */
  async getActiveOrders(): Promise<Order[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<DBOrder>(
      `SELECT * FROM orders 
       WHERE status NOT IN ('delivered', 'cancelled') 
       ORDER BY createdAt DESC`
    );

    return results.map((r) => this.mapToOrder(r));
  }

  /**
   * Update order status
   */
  async updateOrderStatus(orderId: string, status: string): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync(
      `UPDATE orders 
       SET status = ?, updatedAt = datetime('now'), syncStatus = 'pending'
       WHERE id = ?`,
      [status, orderId]
    );
  }

  /**
   * Delete order
   */
  async deleteOrder(orderId: string): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync('DELETE FROM orders WHERE id = ?', [orderId]);
  }

  /**
   * Delete old completed orders (older than 7 days)
   */
  async deleteOldOrders(): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync(
      `DELETE FROM orders 
       WHERE status IN ('delivered', 'cancelled') 
       AND datetime(createdAt) < datetime('now', '-7 days')`
    );
  }

  /**
   * Get unsync orders
   */
  async getUnsyncedOrders(): Promise<Order[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<DBOrder>(
      "SELECT * FROM orders WHERE syncStatus = 'pending'"
    );

    return results.map((r) => this.mapToOrder(r));
  }

  /**
   * Mark orders as synced
   */
  async markAsSynced(orderIds: string[]): Promise<void> {
    const db = database.getDatabase();
    const placeholders = orderIds.map(() => '?').join(',');
    await db.runAsync(
      `UPDATE orders 
       SET syncStatus = 'synced', lastSyncAt = datetime('now')
       WHERE id IN (${placeholders})`,
      orderIds
    );
  }

  /**
   * Map database row to Order object
   */
  private mapToOrder(dbOrder: DBOrder): Order {
    return {
      _id: dbOrder.id,
      orderNumber: dbOrder.orderNumber,
      customerPhoneNumber: dbOrder.customerPhoneNumber,
      warehouseCode: dbOrder.warehouseCode,
      items: JSON.parse(dbOrder.items),
      delivery: JSON.parse(dbOrder.delivery),
      payment: JSON.parse(dbOrder.payment),
      pricing: JSON.parse(dbOrder.pricing),
      status: dbOrder.status as any,
      riderAssignment: dbOrder.riderAssignment
        ? JSON.parse(dbOrder.riderAssignment)
        : undefined,
      timeline: JSON.parse(dbOrder.timeline),
      createdAt: dbOrder.createdAt,
      updatedAt: dbOrder.updatedAt,
    };
  }
}

export const orderRepository = new OrderRepository();

