/**
 * E2E Test: Order Flow
 * Tests complete order lifecycle from acceptance to delivery
 */

describe('Order Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    // Login first
    await loginAsTestRider();
  });

  it('should accept an order', async () => {
    // Navigate to orders
    await element(by.text('Orders')).tap();
    
    // Wait for order list
    await waitFor(element(by.id('order-list'))).toBeVisible();
    
    // Tap first order
    await element(by.id('order-card-0')).tap();
    
    // Verify order details visible
    await expect(element(by.id('order-detail'))).toBeVisible();
  });

  it('should mark order as picked', async () => {
    await navigateToActiveOrder();
    
    // Mark as picked
    await element(by.text('Mark as Picked')).tap();
    
    await waitFor(element(by.text('Success')))
      .toBeVisible()
      .withTimeout(5000);
    
    await expect(element(by.text('Out for Delivery'))).toBeVisible();
  });

  it('should mark order as delivered with OTP', async () => {
    await navigateToActiveOrder();
    
    // Go through flow
    await element(by.text('Mark as Picked')).tap();
    await waitFor(element(by.text('Out for Delivery'))).toBeVisible();
    
    await element(by.text('Out for Delivery')).tap();
    await waitFor(element(by.text('Mark as Delivered'))).toBeVisible();
    
    // Enter OTP
    const otpInput = element(by.id('delivery-otp-input'));
    await otpInput.typeText('123456');
    
    await element(by.text('Mark as Delivered')).tap();
    
    await waitFor(element(by.text('Order Delivered')))
      .toBeVisible()
      .withTimeout(5000);
  });

  it('should reject an order with acceptance screen', async () => {
    // Wait for order assignment notification
    await waitFor(element(by.text('New Order!')))
      .toBeVisible()
      .withTimeout(10000);
    
    await element(by.text('Reject')).tap();
    
    await expect(element(by.text('Dashboard'))).toBeVisible();
  });
});

// Helper functions
async function loginAsTestRider() {
  const phoneInput = element(by.id('phone-input'));
  await phoneInput.typeText('+911234567890');
  await element(by.text('Send OTP')).tap();
  
  await waitFor(element(by.text('Enter OTP'))).toBeVisible();
  
  for (let i = 0; i < 6; i++) {
    await element(by.id(`otp-input-${i}`)).typeText('1');
  }
  
  await waitFor(element(by.text('Dashboard'))).toBeVisible();
}

async function navigateToActiveOrder() {
  await element(by.text('Orders')).tap();
  await waitFor(element(by.id('order-list'))).toBeVisible();
  await element(by.id('order-card-0')).tap();
}

