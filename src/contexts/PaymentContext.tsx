/**
 * Payment Context
 * Global state management for payment method
 */

import React, { createContext, ReactNode, useContext, useState } from 'react';
import { BankDetails, INITIAL_PAYMENT, PaymentMethod, UpiDetails } from '../types/payment';

interface PaymentContextType {
  paymentMethod: PaymentMethod;
  updatePaymentMethod: (method: PaymentMethod) => void;
  updateBankDetails: (bankDetails: BankDetails) => void;
  updateUpiDetails: (upiDetails: UpiDetails) => void;
}

const PaymentContext = createContext<PaymentContextType | undefined>(undefined);

export function PaymentProvider({ children }: { children: ReactNode }) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(INITIAL_PAYMENT);

  const updatePaymentMethod = (method: PaymentMethod) => {
    setPaymentMethod(method);
  };

  const updateBankDetails = (bankDetails: BankDetails) => {
    setPaymentMethod({
      type: 'bank',
      bankDetails,
      isVerified: true,
    });
  };

  const updateUpiDetails = (upiDetails: UpiDetails) => {
    setPaymentMethod({
      type: 'upi',
      upiDetails,
      isVerified: true,
    });
  };

  return (
    <PaymentContext.Provider
      value={{
        paymentMethod,
        updatePaymentMethod,
        updateBankDetails,
        updateUpiDetails,
      }}
    >
      {children}
    </PaymentContext.Provider>
  );
}

export function usePayment() {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePayment must be used within PaymentProvider');
  }
  return context;
}






