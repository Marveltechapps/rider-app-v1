/**
 * E2E Test: Authentication Flow
 * Tests complete authentication journey from phone login to OTP verification
 */

describe('Authentication Flow', () => {
  beforeAll(async () => {
    await device.launchApp({
      newInstance: true,
      permissions: { location: 'always', notifications: 'YES' },
    });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should show phone login screen on first launch', async () => {
    await expect(element(by.text('Welcome Rider!'))).toBeVisible();
    await expect(element(by.text('Enter your phone number to get started'))).toBeVisible();
  });

  it('should validate phone number input', async () => {
    const phoneInput = element(by.id('phone-input'));
    
    await phoneInput.typeText('123');
    await element(by.text('Send OTP')).tap();
    
    await expect(element(by.text('Invalid Phone Number'))).toBeVisible();
  });

  it('should send OTP successfully', async () => {
    const phoneInput = element(by.id('phone-input'));
    
    await phoneInput.typeText('+911234567890');
    await element(by.text('Send OTP')).tap();
    
    await waitFor(element(by.text('Enter OTP')))
      .toBeVisible()
      .withTimeout(5000);
  });

  it('should complete OTP verification', async () => {
    const phoneInput = element(by.id('phone-input'));
    
    await phoneInput.typeText('+911234567890');
    await element(by.text('Send OTP')).tap();
    
    await waitFor(element(by.text('Enter OTP'))).toBeVisible();
    
    // Enter OTP
    for (let i = 0; i < 6; i++) {
      await element(by.id(`otp-input-${i}`)).typeText('1');
    }
    
    // Should auto-verify
    await waitFor(element(by.text('Dashboard')))
      .toBeVisible()
      .withTimeout(5000);
  });

  it('should show error on invalid OTP', async () => {
    const phoneInput = element(by.id('phone-input'));
    
    await phoneInput.typeText('+911234567890');
    await element(by.text('Send OTP')).tap();
    
    await waitFor(element(by.text('Enter OTP'))).toBeVisible();
    
    // Enter wrong OTP
    for (let i = 0; i < 6; i++) {
      await element(by.id(`otp-input-${i}`)).typeText('0');
    }
    
    await expect(element(by.text('Verification Failed'))).toBeVisible();
  });

  it('should allow OTP resend after timeout', async () => {
    const phoneInput = element(by.id('phone-input'));
    
    await phoneInput.typeText('+911234567890');
    await element(by.text('Send OTP')).tap();
    
    await waitFor(element(by.text('Enter OTP'))).toBeVisible();
    
    // Wait for resend timer
    await waitFor(element(by.text('Resend OTP')))
      .toBeVisible()
      .withTimeout(35000);
    
    await element(by.text('Resend OTP')).tap();
    
    await expect(element(by.text('Resend OTP in 30s'))).toBeVisible();
  });
});

