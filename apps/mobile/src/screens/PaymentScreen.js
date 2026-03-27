import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useConnectivity } from '../context/ConnectivityContext';
import { processCardPayment, processCashPayment, formatCurrency } from '../services/payments';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
export default function PaymentScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { visitId } = route.params;
  const { isOnline } = useConnectivity();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [processingError, setProcessingError] = useState(null);
  const [transactionId, setTransactionId] = useState(null);
  const { data: visit, isLoading } = useQuery(
    ['visit', visitId],
    () => fetchVisitDetails(visitId),
    {
      refetchOnWindowFocus: false,
      retry: 1
    }
  );
  const fetchVisitDetails = async (id) => {
    const response = await api.get(`/visits/${id}`, true);
    if (response.success) {
      return response.data;
    }
    throw new Error('Failed to fetch visit details');
  };
  const handleCardPayment = async () => {
    if (!visit || isProcessing) return;
    setIsProcessing(true);
    setProcessingError(null);
    try {
      const paymentResult = await processCardPayment({
        amount: visit.donationAmount,
        visitId: visit.id
      });
      if (paymentResult.success) {
        setTransactionId(paymentResult.transactionId);
        setPaymentSuccess(true);
        setTimeout(() => {
          navigation.goBack();
        }, 3000);
      } else {
        setProcessingError(paymentResult.error || 'Payment processing failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setProcessingError('An unexpected error occurred while processing payment');
    } finally {
      setIsProcessing(false);
    }
  };
  const handleCashPayment = async () => {
    if (!visit || isProcessing) return;
    setIsProcessing(true);
    setProcessingError(null);
    try {
      const paymentResult = await processCashPayment({
        amount: visit.donationAmount,
        visitId: visit.id
      });
      if (paymentResult.success) {
        setPaymentSuccess(true);
        setTimeout(() => {
          navigation.goBack();
        }, 2000);
      } else {
        setProcessingError(paymentResult.error || 'Failed to record cash payment');
      }
    } catch (error) {
      console.error('Cash payment error:', error);
      setProcessingError('An unexpected error occurred while recording cash payment');
    } finally {
      setIsProcessing(false);
    }
  };
  const handleCancel = () => {
    navigation.goBack();
  };
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0059E4" />
          <Text style={styles.loadingText}>Loading payment details...</Text>
        </View>
      </SafeAreaView>
    );
  }
  if (!visit) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <FontAwesome5 name="exclamation-circle" size={48} color="#FF3B30" />
          <Text style={styles.errorText}>
            Could not load visit details. Please try again later.
          </Text>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {paymentSuccess ? (
          <View style={styles.successContainer}>
            <View style={styles.successIconContainer}>
              <FontAwesome5 name="check-circle" size={60} color="#34C759" />
            </View>
            <Text style={styles.successTitle}>Payment Successful!</Text>
            <View style={styles.paymentDetails}>
              <Text style={styles.paymentAmount}>
                {formatCurrency(visit.donationAmount)}
              </Text>
              {transactionId && (
                <Text style={styles.transactionId}>
                  Transaction ID: {transactionId}
                </Text>
              )}
              <Text style={styles.successMessage}>
                Thank you for collecting this donation
              </Text>
            </View>
            <TouchableOpacity
              style={styles.doneButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.doneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.headerContainer}>
              <Text style={styles.headerTitle}>Process Payment</Text>
              <Text style={styles.headerAmount}>
                {formatCurrency(visit.donationAmount)}
              </Text>
            </View>
            <View style={styles.paymentMethodsContainer}>
              <Text style={styles.sectionLabel}>Select Payment Method</Text>
              <TouchableOpacity
                style={styles.paymentMethodCard}
                onPress={handleCardPayment}
                disabled={isProcessing}
              >
                <View style={styles.paymentMethodContent}>
                  <MaterialIcons name="contactless" size={32} color="#0059E4" />
                  <View style={styles.paymentMethodInfo}>
                    <Text style={styles.paymentMethodTitle}>Card / NFC Payment</Text>
                    <Text style={styles.paymentMethodDescription}>
                      Process credit/debit card or NFC payment
                    </Text>
                  </View>
                </View>
                {isProcessing && (
                  <ActivityIndicator size="small" color="#0059E4" style={styles.processingIndicator} />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.paymentMethodCard}
                onPress={handleCashPayment}
                disabled={isProcessing}
              >
                <View style={styles.paymentMethodContent}>
                  <MaterialIcons name="payments" size={32} color="#34C759" />
                  <View style={styles.paymentMethodInfo}>
                    <Text style={styles.paymentMethodTitle}>Cash Payment</Text>
                    <Text style={styles.paymentMethodDescription}>
                      Record cash payment received
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
              {!isOnline && (
                <View style={styles.offlineWarning}>
                  <MaterialIcons name="cloud-off" size={20} color="#FF9500" />
                  <Text style={styles.offlineWarningText}>
                    You are offline. Payment will be processed when connection is restored.
                  </Text>
                </View>
              )}
              {processingError && (
                <View style={styles.errorMessage}>
                  <MaterialIcons name="error" size={20} color="#FF3B30" />
                  <Text style={styles.errorMessageText}>{processingError}</Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              disabled={isProcessing}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#0059E4',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  headerContainer: {
    alignItems: 'center',
    marginVertical: 24,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  headerAmount: {
    fontSize: 32,
    fontWeight: '700',
    color: '#34C759',
  },
  paymentMethodsContainer: {
    marginBottom: 32,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 16,
  },
  paymentMethodCard: {
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paymentMethodContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodInfo: {
    marginLeft: 16,
    flex: 1,
  },
  paymentMethodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  paymentMethodDescription: {
    fontSize: 14,
    color: '#8E8E93',
  },
  processingIndicator: {
    marginLeft: 8,
  },
  offlineWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 149, 0, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  offlineWarningText: {
    fontSize: 14,
    color: '#FF9500',
    marginLeft: 8,
    flex: 1,
  },
  errorMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  errorMessageText: {
    fontSize: 14,
    color: '#FF3B30',
    marginLeft: 8,
    flex: 1,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#8E8E93',
    fontWeight: '600',
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  successIconContainer: {
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 24,
  },
  paymentDetails: {
    alignItems: 'center',
    marginBottom: 32,
  },
  paymentAmount: {
    fontSize: 36,
    fontWeight: '700',
    color: '#34C759',
    marginBottom: 12,
  },
  transactionId: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 16,
  },
  successMessage: {
    fontSize: 16,
    color: '#1C1C1E',
    textAlign: 'center',
  },
  doneButton: {
    backgroundColor: '#0059E4',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 8,
  },
  doneButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
