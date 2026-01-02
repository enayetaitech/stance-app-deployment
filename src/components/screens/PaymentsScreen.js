import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { H2Text, H3Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { colors } from '../../theme/colors';
import { SAMPLE_SAVED_PAYMENT_METHODS } from '../../utils/constants';
import { twStyles } from '../../theme/utils';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserInvoices, generateInvoicePDF } from '../../utils/network';
import { downloadInvoicePDF } from '../../utils/pdfDownload';

const PaymentsScreen = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState(null);

  useEffect(() => {
    loadInvoices();
  }, []);

  const getUserData = async () => {
    const userDataString = await AsyncStorage.getItem('userData');
    return JSON.parse(userDataString);
  };

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const userData = await getUserData();
      const patientId = userData?.user?._id;

      if (!patientId) {
        console.log('No patient ID found');
        setLoading(false);
        return;
      }

      const response = await getUserInvoices(patientId);
      const invoicesData = response?.invoices?.data || [];
      setInvoices(invoicesData);
    } catch (error) {
      console.error('Error loading invoices:', error);
      Alert.alert('Error', 'Failed to load payment history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatPaymentMode = (invoice) => {
    const payment = invoice.payment;
    
    if (!payment) {
      // No payment data - check invoice status and amount to determine type
      if (invoice.status === 'PAID') {
        if (invoice.amount === 100) {
          return 'RAZORPAY';
        }
        if (invoice.amount > 100) {
          return 'MULTI PACKAGES';
        }
        return 'RAZORPAY';
      }
      return 'Invoice';
    }
    
    // Handle different payment structures
    if (typeof payment === 'object') {
      // Check if it's a Payments type (multiple payments)
      if (payment.__typename === 'Payments') {
        return 'MULTI PACKAGES';
      }
      
      // Check for payments array (multiple payments)
      if ('payments' in payment && Array.isArray(payment.payments) && payment.payments.length > 1) {
        return 'MULTI PACKAGES';
      }
      
      // Single payment - check if it has mode
      if ('mode' in payment && payment.mode) {
        return payment.mode;
      }
      
      // If payment is an ObjectId (single payment reference), default to RAZORPAY
      if (payment._id || typeof payment === 'string') {
        return 'RAZORPAY';
      }
    }
    
    return 'Invoice';
  };

  const handleDownloadInvoice = async (invoice) => {
    try {
      setDownloadingInvoiceId(invoice._id);
      
      // Generate PDF on demand (triggers server-side Puppeteer generation)
      const pdfUrl = await generateInvoicePDF(invoice._id);
      
      if (!pdfUrl) {
        Alert.alert('Error', 'Failed to generate PDF. Please try again.');
        return;
      }

      // Download the PDF from the URL
      await downloadInvoicePDF(pdfUrl, invoice.seqNo || invoice._id);
    } catch (error) {
      console.error('Error downloading invoice:', error);
      Alert.alert(
        'Download Failed',
        error.message || 'Failed to download invoice. Please try again.'
      );
    } finally {
      setDownloadingInvoiceId(null);
    }
  };

  const transformInvoiceToPaymentHistory = (invoice) => {
    const paymentMode = formatPaymentMode(invoice);
    const isDownloading = downloadingInvoiceId === invoice._id;

    return {
      title: paymentMode,
      description: `INR ${Number(invoice.amount || 0).toLocaleString('en-IN')}`,
      subtitle: formatDate(invoice.createdAt),
      rightElement: (
        <TouchableOpacity
          onPress={() => handleDownloadInvoice(invoice)}
          disabled={isDownloading}
          style={styles.downloadButton}
        >
          {isDownloading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Ionicons name="download-outline" size={20} color={colors.primary} />
          )}
        </TouchableOpacity>
      ),
    };
  };

  const paymentHistoryItems = invoices.map(transformInvoiceToPaymentHistory);

  const handleAddPaymentMethod = () => {
    console.log('Adding new payment method...');
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Payments" />
      <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={[styles.section, twStyles['mt-16']]}>
            <H3Text style={styles.sectionTitle}>Saved Payment methods</H3Text>
            <MultipleInfoCard items={SAMPLE_SAVED_PAYMENT_METHODS} />
          </View>

          <View style={styles.section}>
            <H3Text style={styles.sectionTitle}>Previous Payments</H3Text>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : paymentHistoryItems.length > 0 ? (
              <MultipleInfoCard items={paymentHistoryItems} />
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="receipt-outline" size={48} color={colors.borderGradient?.start || '#ccc'} />
                <H3Text style={styles.emptyText}>No payment history found</H3Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  section: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    color: colors.primary,
    marginBottom: 16,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: colors.borderGradient.start,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  downloadButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    marginTop: 16,
    color: colors.borderGradient?.start || '#999',
    fontSize: 16,
  },
});

export default PaymentsScreen;
