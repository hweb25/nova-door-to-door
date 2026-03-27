import { Alert } from 'react-native';

// Stripe Demo Keys - Replace with live keys in production
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51Demo000000000000000000000000000000000000000000';

// Demo mode: simulates Stripe payment flow
// When you have real keys, replace and enable real Stripe SDK

export const stripeConfig = {
  publishableKey: STRIPE_PUBLISHABLE_KEY,
  merchantIdentifier: 'merchant.com.azirm.collector',
  urlScheme: 'azirm',
};

// Payment methods supported
export const PAYMENT_METHODS = {
  CASH: 'cash',
  CARD: 'card',
  TRANSFER: 'transfer',
  TAP_TO_PAY: 'tap_to_pay',
};

// Payment method labels (French)
export const PAYMENT_LABELS = {
  cash: { label: 'Espèces', icon: 'cash-outline', color: '#10B981' },
  card: { label: 'Carte bancaire', icon: 'card-outline', color: '#6366F1' },
  transfer: { label: 'Virement', icon: 'swap-horizontal-outline', color: '#3B82F6' },
  tap_to_pay: { label: 'Tap to Pay', icon: 'phone-portrait-outline', color: '#F59E0B' },
};

// Process card payment via Stripe
export const processStripePayment = async ({ amount, currency = 'cad', donorName, donorEmail }) => {
  const paymentIntentId = `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  return {
    success: true,
    paymentIntentId,
    amount,
    currency,
    status: 'succeeded',
    method: 'card',
  };
};

// Process Tap to Pay payment
export const processTapToPay = async ({ amount, currency = 'cad' }) => {
  const paymentId = `ttp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  return {
    success: true,
    paymentId,
    amount,
    currency,
    status: 'succeeded',
    method: 'tap_to_pay',
  };
};

// Process cash payment (just record it)
export const processCashPayment = async ({ amount, donorName }) => {
  const transactionId = `cash_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  return {
    success: true,
    transactionId,
    amount,
    status: 'completed',
    method: 'cash',
  };
};

// Process transfer payment
export const processTransferPayment = async ({ amount, donorName, reference }) => {
  const transactionId = `xfer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  return {
    success: true,
    transactionId,
    amount,
    status: 'pending', // Transfers are pending until confirmed
    method: 'transfer',
    reference: reference || transactionId,
  };
};

// Calculate commission
export const calculateCommission = (amount, rate = 0.35) => {
  return parseFloat((amount * rate).toFixed(2));
};

// Format currency
export const formatCurrency = (amount, currency = 'CAD') => {
  return new Intl.NumberFormat('fr-CA', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount || 0);
};
