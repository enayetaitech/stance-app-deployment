/* eslint-disable prettier/prettier */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { H2Text, H3Text, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import BottomSheet from '../ui-molecules/BottomSheet';
import { colors } from '../../theme/colors';
import { SAMPLE_SAVED_PAYMENT_METHODS } from '../../utils/constants';
import { twStyles } from '../../theme/utils';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserInvoices, generateInvoicePDF, getPatientAdvanceSummaries } from '../../utils/network';
import { downloadInvoicePDF } from '../../utils/pdfDownload';

const PaymentsScreen = () => {
  const [invoices, setInvoices] = useState([]);
  const [advances, setAdvances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [advancesLoading, setAdvancesLoading] = useState(true);
  const [downloadingInvoiceId, setDownloadingInvoiceId] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const userData = await getUserData();
    const patientId = userData?.user?._id;
    if (patientId) {
      loadInvoices(patientId);
      loadAdvances(patientId);
    } else {
      setLoading(false);
      setAdvancesLoading(false);
    }
  };

  const getUserData = async () => {
    const userDataString = await AsyncStorage.getItem('userData');
    return JSON.parse(userDataString);
  };

  const loadInvoices = async (patientId) => {
    try {
      setLoading(true);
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

  const loadAdvances = async (patientId) => {
    try {
      setAdvancesLoading(true);
      const response = await getPatientAdvanceSummaries(patientId);
      const advancesData = response?.patientAdvanceSummaries?.data || [];
      setAdvances(advancesData);
    } catch (error) {
      console.error('Error loading advances:', error);
    } finally {
      setAdvancesLoading(false);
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

  const formatDateTime = (timestamp) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return `${date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} ${date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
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
        return String(payment.mode).replace(/_/g, ' ');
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
    const isDownloading = downloadingInvoiceId === invoice._id;
    const title = invoice.seqNo ? `#${invoice.seqNo}` : formatPaymentMode(invoice);

    return {
      title: title,
      description: formatDate(invoice.createdAt),
      onPress: () => setSelectedInvoice(invoice),
      rightElement: (
        <View style={styles.rightContainer}>
          <H3Text style={styles.amountText}>
            INR {Number(invoice.amount || 0).toLocaleString('en-IN')}
          </H3Text>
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
        </View>
      ),
    };
  };

  const paymentHistoryItems = invoices.map(transformInvoiceToPaymentHistory);

  // Calculate total package balance from all advances
  const getTotalPackageBalance = () => {
    return advances.reduce((total, advance) => {
      return total + (advance.currentBalance || 0);
    }, 0);
  };

  // Transform advances to package balance items for display
  const transformAdvanceToBalanceItem = (advance) => {
    const packageItem = advance.packageItems?.find((item) => item.packageName);
    const title = packageItem?.packageName || 'Package';

    return {
      title: title,
      description: formatDate(advance.createdAt),
      rightElement: (
        <H3Text style={styles.amountText}>
          INR {Number(advance.currentBalance || 0).toLocaleString('en-IN')}
        </H3Text>
      ),
    };
  };

  const packageBalanceItems = advances
    .filter(advance => advance.currentBalance > 0)
    .map(transformAdvanceToBalanceItem);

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
          {false && (
            <View style={[styles.section, twStyles['mt-16']]}>
              <H3Text style={styles.sectionTitle}>Saved Payment methods</H3Text>
              <MultipleInfoCard items={SAMPLE_SAVED_PAYMENT_METHODS} />
            </View>
          )}

          {/* Package Balance Card */}
          <View style={styles.section}>
            <View style={styles.balanceHeader}>
              <H3Text style={styles.balanceTitle}>Package Balance</H3Text>
              <H2Text style={styles.balanceAmount}>
                INR {Number(getTotalPackageBalance()).toLocaleString('en-IN')}
              </H2Text>
            </View>
            {advancesLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : packageBalanceItems.length > 0 ? (
              <MultipleInfoCard items={packageBalanceItems} />
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="wallet-outline" size={48} color={colors.borderGradient?.start || '#ccc'} />
                <H3Text style={styles.emptyText}>No package balance</H3Text>
              </View>
            )}
          </View>

          {/* Previous Payments Card */}
          <View style={styles.section}>
            <H3Text style={styles.sectionTitle}>Previous Payments</H3Text>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : paymentHistoryItems.length > 0 ? (
              <MultipleInfoCard items={paymentHistoryItems} touchable />
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="receipt-outline" size={48} color={colors.borderGradient?.start || '#ccc'} />
                <H3Text style={styles.emptyText}>No payment history found</H3Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>

      {/* Invoice Detail Bottom Sheet */}
      <BottomSheet
        isVisible={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        title="Invoice Details"
      >
        {selectedInvoice && (
          <View style={styles.invoiceDetail}>
            <View style={styles.invoiceDetailRow}>
              <SmallText style={styles.invoiceDetailLabel}>Invoice No.</SmallText>
              <H3Text style={styles.invoiceDetailValue}>
                {selectedInvoice.seqNo ? `#${selectedInvoice.seqNo}` : '—'}
              </H3Text>
            </View>
            <View style={styles.invoiceDetailDivider} />
            <View style={styles.invoiceDetailRow}>
              <SmallText style={styles.invoiceDetailLabel}>Patient</SmallText>
              <H3Text style={styles.invoiceDetailValue}>
                {[
                  selectedInvoice.patient?.profileData?.firstName,
                  selectedInvoice.patient?.profileData?.lastName,
                ].filter(Boolean).join(' ') || '—'}
              </H3Text>
            </View>
            <View style={styles.invoiceDetailDivider} />
            <View style={styles.invoiceDetailRow}>
              <SmallText style={styles.invoiceDetailLabel}>Consultant</SmallText>
              <H3Text style={styles.invoiceDetailValue}>
                {[
                  selectedInvoice.appointment?.consultant?.profileData?.firstName,
                  selectedInvoice.appointment?.consultant?.profileData?.lastName,
                ].filter(Boolean).join(' ') || '—'}
              </H3Text>
            </View>
            <View style={styles.invoiceDetailDivider} />
            <View style={styles.invoiceDetailRow}>
              <SmallText style={styles.invoiceDetailLabel}>Treatment</SmallText>
              <H3Text style={styles.invoiceDetailValue}>
                {selectedInvoice.appointment?.treatment?.name || '—'}
              </H3Text>
            </View>
            <View style={styles.invoiceDetailDivider} />
            <View style={styles.invoiceDetailRow}>
              <SmallText style={styles.invoiceDetailLabel}>Start Time</SmallText>
              <H3Text style={styles.invoiceDetailValue}>
                {formatDateTime(selectedInvoice.appointment?.event?.startTime)}
              </H3Text>
            </View>
            <View style={styles.invoiceDetailDivider} />
            <View style={styles.invoiceDetailRow}>
              <SmallText style={styles.invoiceDetailLabel}>Amount</SmallText>
              <H3Text style={[styles.invoiceDetailValue, styles.invoiceDetailAmount]}>
                INR {Number(selectedInvoice.amount || 0).toLocaleString('en-IN')}
              </H3Text>
            </View>
          </View>
        )}
      </BottomSheet>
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
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceTitle: {
    fontSize: 20,
    color: colors.primary,
  },
  balanceAmount: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: '600',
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
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amountText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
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
  invoiceDetail: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  invoiceDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  invoiceDetailDivider: {
    height: 1,
    backgroundColor: colors.borderGradient?.start || '#E5E7EB',
    opacity: 0.5,
  },
  invoiceDetailLabel: {
    color: '#6B7280',
    fontSize: 13,
  },
  invoiceDetailValue: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  invoiceDetailAmount: {
    fontWeight: '700',
  },
});

export default PaymentsScreen;
