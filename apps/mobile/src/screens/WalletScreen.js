import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl, Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';

const { width } = Dimensions.get('window');

const WalletScreen = () => {
  const { user, userName } = useAuth();
  const [totalCollected, setTotalCollected] = useState(0);
  const [totalCommission, setTotalCommission] = useState(0);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user) fetchAllData();
  }, [user]);

  async function fetchAllData() {
    try {
      const { data: collectorData, error: collectorError } = await supabase
        .from('collectors')
        .select('id, wallet_balance, total_collected, commission')
        .eq('user_id', user.id)
        .single();
      if (collectorError) throw collectorError;

      setTotalCollected(collectorData.total_collected || 0);
      setTotalCommission(Number(collectorData.commission) || 0);

      const { data: donationsData, error: donationsError } = await supabase
        .from('donations')
        .select('id, amount, created_at, donor_name, payment_method, status, address_id')
        .eq('collector_id', collectorData.id)
        .order('created_at', { ascending: false });
      if (donationsError) throw donationsError;

      setDonations(donationsData || []);
    } catch (err) {
      console.error('Erreur:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const onRefresh = () => { setRefreshing(true); fetchAllData(); };

  const groupedDonations = donations.reduce((groups, donation) => {
    const date = new Date(donation.created_at).toLocaleDateString('fr-CA');
    if (!groups[date]) groups[date] = [];
    groups[date].push(donation);
    return groups;
  }, {});

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#262626" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#262626']} />}
      >
        {/* Dark Header */}
        <View style={styles.header}>
          <LinearGradient colors={['#262626', '#3A3A3A']} style={styles.headerGradient}>
            <Text style={styles.headerTitle}>Mon Portefeuille</Text>
            <Text style={styles.headerSub}>Gestion de vos revenus</Text>

            {/* Total Balance */}
            <View style={styles.totalCard}>
              <Text style={styles.totalLabel}>SOLDE TOTAL</Text>
              <Text style={styles.totalAmount}>${totalCollected.toFixed(2)}</Text>
              <View style={styles.totalBadge}>
                <View style={styles.activeDot} />
                <Text style={styles.totalBadgeText}>ACTIF</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Two Cards */}
        <View style={styles.cardsRow}>
          <View style={styles.miniCard}>
            <View style={[styles.miniIcon, { backgroundColor: '#26262612' }]}>
              <Ionicons name="trending-up" size={20} color="#262626" />
            </View>
            <Text style={styles.miniAmount}>${totalCollected.toFixed(0)}</Text>
            <Text style={styles.miniLabel}>Total collecté</Text>
          </View>
          <View style={styles.miniCard}>
            <View style={[styles.miniIcon, { backgroundColor: '#26262612' }]}>
              <MaterialIcons name="account-balance-wallet" size={20} color="#262626" />
            </View>
            <Text style={styles.miniAmount}>${totalCommission.toFixed(0)}</Text>
            <Text style={styles.miniLabel}>Commissions</Text>
          </View>
        </View>

        {/* Summary Stats */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{donations.length}</Text>
            <Text style={styles.summaryLabel}>Total dons</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>
              ${donations.length > 0 ? (totalCollected / donations.length).toFixed(0) : '0'}
            </Text>
            <Text style={styles.summaryLabel}>Moy. / don</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>35%</Text>
            <Text style={styles.summaryLabel}>Commission</Text>
          </View>
        </View>

        {/* Donation History */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Historique</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{donations.length}</Text>
            </View>
          </View>

          {donations.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="wallet-outline" size={32} color="#64748B" />
              </View>
              <Text style={styles.emptyText}>Aucun don enregistré</Text>
              <Text style={styles.emptySubtext}>Commencez votre tournée pour voir vos dons ici</Text>
            </View>
          ) : (
            Object.entries(groupedDonations).map(([date, dayDonations]) => (
              <View key={date}>
                <View style={styles.dateRow}>
                  <Text style={styles.dateText}>{date}</Text>
                  <Text style={styles.dateTotalText}>
                    ${dayDonations.reduce((s, d) => s + (d.amount || 0), 0).toFixed(2)}
                  </Text>
                </View>
                {dayDonations.map(donation => (
                  <View key={donation.id} style={styles.txCard}>
                    <View style={styles.txLeft}>
                      <View style={[styles.txIcon, {
                        backgroundColor: donation.payment_method === 'Espèces' ? '#26262610' : '#26262610'
                      }]}>
                        <Ionicons
                          name={donation.payment_method === 'Espèces' ? 'cash-outline' : 'card-outline'}
                          size={20}
                          color={donation.payment_method === 'Espèces' ? '#262626' : '#262626'}
                        />
                      </View>
                      <View>
                        <Text style={styles.txAmount}>+${(donation.amount || 0).toFixed(2)}</Text>
                        <Text style={styles.txMethod}>{donation.payment_method || 'Inconnu'}</Text>
                      </View>
                    </View>
                    <View style={styles.txRight}>
                      <Text style={styles.txTime}>
                        {new Date(donation.created_at).toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' })}
                      </Text>
                      <View style={[styles.statusBadge, {
                        backgroundColor: donation.status === 'completed' ? '#26262612' : '#F59E0B12'
                      }]}>
                        <Text style={[styles.statusText, {
                          color: donation.status === 'completed' ? '#000000' : '#D97706'
                        }]}>
                          {donation.status === 'completed' ? 'Complété' : 'En attente'}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ))
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEECE5' },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: '#64748B', fontSize: 14 },

  // Header
  header: { overflow: 'hidden' },
  headerGradient: { paddingTop: 20, paddingBottom: 28, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#F7F5EF' },
  headerSub: { fontSize: 13, color: '#94A3B8', marginTop: 2, marginBottom: 20 },

  totalCard: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', alignItems: 'center',
  },
  totalLabel: { fontSize: 11, color: '#64748B', fontWeight: '600', letterSpacing: 1, marginBottom: 6 },
  totalAmount: { fontSize: 40, fontWeight: '800', color: '#F7F5EF', letterSpacing: -1 },
  totalBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, backgroundColor: 'rgba(249, 213, 74,0.12)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#262626' },
  totalBadgeText: { fontSize: 10, color: '#262626', fontWeight: '700', letterSpacing: 0.5 },

  // Cards
  cardsRow: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 16, gap: 12 },
  miniCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: 18, padding: 16, alignItems: 'center',
    borderWidth: 1, borderColor: '#EFEDE6', gap: 8,
  },
  miniIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  miniAmount: { fontSize: 22, fontWeight: '700', color: '#262626' },
  miniLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },

  // Summary
  summaryCard: {
    marginHorizontal: 16, marginTop: 12, backgroundColor: '#FFF',
    borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#EFEDE6',
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontSize: 18, fontWeight: '700', color: '#262626' },
  summaryLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '500', marginTop: 4 },
  summaryDivider: { width: 1, height: 32, backgroundColor: '#EFEDE6' },

  // Section
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#262626' },
  countBadge: { backgroundColor: '#262626', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  countText: { fontSize: 11, color: '#FFF', fontWeight: '600' },

  // Empty
  emptyCard: { backgroundColor: '#FFF', borderRadius: 18, padding: 32, alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#EFEDE6' },
  emptyIconWrap: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#EFEDE6', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyText: { fontSize: 15, fontWeight: '600', color: '#475569' },
  emptySubtext: { fontSize: 12, color: '#94A3B8', textAlign: 'center' },

  // Date groups
  dateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  dateText: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  dateTotalText: { fontSize: 12, fontWeight: '700', color: '#262626' },

  // Transaction cards
  txCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: 16, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: '#EFEDE6',
  },
  txLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  txIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  txAmount: { fontSize: 15, fontWeight: '700', color: '#262626' },
  txMethod: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  txRight: { alignItems: 'flex-end', gap: 4 },
  txTime: { fontSize: 11, color: '#94A3B8' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 10, fontWeight: '600' },
});

export default WalletScreen;
