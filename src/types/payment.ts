/**
 * Payment Types
 * Type definitions for payment methods
 */

export type PaymentMethodType = 'bank' | 'upi';

export interface BankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
}

export interface UpiDetails {
  accountHolderName: string;
  upiId: string;
}

export interface PaymentMethod {
  type: PaymentMethodType;
  bankDetails?: BankDetails;
  upiDetails?: UpiDetails;
  isVerified: boolean;
}

// Mock initial payment data
export const INITIAL_PAYMENT: PaymentMethod = {
  type: 'bank',
  bankDetails: {
    accountHolderName: 'Rajesh Kumar',
    accountNumber: '98765432101234',
    ifscCode: 'HDFC0001234',
    bankName: 'HDFC Bank',
  },
  isVerified: true,
};

