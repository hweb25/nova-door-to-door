import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Dimensions, ActivityIndicator, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../supabase';
import { outcomeOf } from '../services/visits';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48 - 12) / 2;

export default function StatsScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalDonations: 0, totalAmount: 0, avgDonation: 0,
    donationsThisWeek: 0, donationsThisMonth: 0,
    acceptedVisits: 0, refusedVisits: 0, absentVisits: 0, pendingVisits: 0,
    commission: 0,
  });

  useEffect(() => { if (user?.id) fetchStats(); }, [user]);

  async function fetchStats() {
    try {
      const { data: collector } = await supabase
        .from('collectors').select('id, commission, total_collected')
        .eq('user_id', user.id).single();
      if (!collector) return;

      const { data: donations } = await supabase
        .from('donations').select('amount, created_at').eq('collector_id', collector.id);

      const { data: addresses } = await supabase
        .from('donor_addresses').select('status')
        .or(`collector_id.eq.${collector.id},assigned_collector_id.eq.${collector.id}`);

      const now = new Date();
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);

      const allDonations = donations || [];
      const totalAmount = allDonations.reduce((s, d) => s + Number(d.amount || 0), 0);
      const allAddresses = addresses || [];

      setStats({
        totalDonations: allDonations.length,
        totalAmount,
        avgDonation: allDonations.length > 0 ? totalAmount / allDonations.length : 0,
        donationsThisWeek: allDonations.filter(d => new Date(d.created_at) >= weekAgo).length,
        donationsThisMonth: allDonations.filter(d => new Date(d.created_at) >= monthAgo).length,
        acceptedVisits: allAddresses.filter(a => outcomeOf(a.status) === 'accepted').length,
        refusedVisits: allAddresses.filter(a => outcomeOf(a.status) === 'refused').length,
        absentVisits: allAddresses.filter(a => ['absent', 'later'].includes(outcomeOf(a.status))).length,
        pendingVisits: allAddresses.filter(a => outcomeOf(a.status) === 'todo').length,
        commission: Number(collector.commission) || 0,
      });
    } catch (err) {
      console.error('Erreur stats:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const onRefresh = () => { setRefreshing(true); fetchStats(); };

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

  const totalVisits = stats.acceptedVisits + stats.refusedVisits + stats.absentVisits;
  const acceptRate = totalVisits > 0 ? ((stats.acceptedVisits / totalVisits) * 100).toFixed(0) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#262626']} />}
      >
        {/* Dark Header */}
        <View style={styles.header}>
          <LinearGradient colors={['#262626', '#3A3A3A']} style={styles.headerGradient}>
            <Text style={styles.headerTitle}>Statistiques</Text>
            <Text style={styles.headerSub}>Vue d'ensemble de vos performances</Text>

            {/* Hero Stats */}
            <View style={styles.heroRow}>
              <View style={styles.heroItem}>
                <Text style={styles.heroValue}>{stats.totalDonations}</Text>
                <Text style={styles.heroLabel}>Dons totaux</Text>
              </View>
              <View style={styles.heroDivider} />
              <View style={styles.heroItem}>
                <Text style={styles.heroValue}>${stats.totalAmount.toFixed(0)}</Text>
                <Text style={styles.heroLabel}>Total collecté</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Stats Grid */}
        <View style={styles.gridSection}>
          <Text style={styles.sectionTitle}>Résumé</Text>
          <View style={styles.grid}>
            <StatCard icon="trending-up" iconColor="#262626" label="Moy. par don" value={`$${stats.avgDonation.toFixed(0)}`} />
            <StatCard icon="today" iconColor="#262626" label="Cette semaine" value={stats.donationsThisWeek} />
            <StatCard icon="date-range" iconColor="#F59E0B" label="Ce mois" value={stats.donationsThisMonth} />
            <StatCard icon="monetization-on" iconColor="#EF4444" label="Commission" value={`$${stats.commission.toFixed(0)}`} />
          </View>
        </View>

        {/* Visits Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Visites</Text>
          <View style={styles.visitCard}>
            {/* Accept rate circle */}
            <View style={styles.rateWrap}>
              <View style={styles.rateCircle}>
                <LinearGradient colors={['#262626', '#000000']} style={styles.rateGradient}>
                  <Text style={styles.rateValue}>{acceptRate}%</Text>
                </LinearGradient>
              </View>
              <Text style={styles.rateLabel}>Taux d'acceptation</Text>
            </View>

            <View style={styles.visitBars}>
              <VisitBar label="Accepté" count={stats.acceptedVisits} color="#262626" total={totalVisits + stats.pendingVisits} />
              <VisitBar label="Refusé" count={stats.refusedVisits} color="#EF4444" total={totalVisits + stats.pendingVisits} />
              <VisitBar label="Absent" count={stats.absentVisits} color="#F59E0B" total={totalVisits + stats.pendingVisits} />
              <VisitBar label="En attente" count={stats.pendingVisits} color="#94A3B8" total={totalVisits + stats.pendingVisits} />
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, iconColor, label, value }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: iconColor + '12' }]}>
        <MaterialIcons name={icon} size={22} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function VisitBar({ label, count, color, total }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <View style={styles.barRow}>
      <View style={styles.barLeft}>
        <View style={[styles.barDot, { backgroundColor: color }]} />
        <Text style={styles.barLabel}>{label}</Text>
      </View>
      <View style={styles.barTrack}>
        <View style={styles.barBg}>
          <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
        </View>
      </View>
      <Text style={styles.barCount}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEECE5' },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: '#64748B', fontSize: 14 },

  // Header
  header: { overflow: 'hidden' },
  headerGradient: { paddingTop: 20, paddingBottom: 24, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#F7F5EF' },
  headerSub: { fontSize: 13, color: '#94A3B8', marginTop: 2, marginBottom: 20 },

  heroRow: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18, padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  heroItem: { flex: 1, alignItems: 'center' },
  heroValue: { fontSize: 32, fontWeight: '800', color: '#F7F5EF', letterSpacing: -0.5 },
  heroLabel: { fontSize: 12, color: '#94A3B8', fontWeight: '500', marginTop: 4 },
  heroDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginHorizontal: 8 },

  // Grid
  gridSection: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#262626', marginBottom: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    width: CARD_WIDTH, backgroundColor: '#FFF', borderRadius: 18, padding: 16,
    alignItems: 'center', gap: 8, borderWidth: 1, borderColor: '#EFEDE6',
  },
  statIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: 22, fontWeight: '700', color: '#262626' },
  statLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },

  // Visits
  section: { paddingHorizontal: 16, marginTop: 24 },
  visitCard: {
    backgroundColor: '#FFF', borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: '#EFEDE6',
  },
  rateWrap: { alignItems: 'center', marginBottom: 24 },
  rateCircle: { width: 88, height: 88, borderRadius: 44, overflow: 'hidden', marginBottom: 8 },
  rateGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  rateValue: { fontSize: 28, fontWeight: '800', color: '#FFF' },
  rateLabel: { fontSize: 13, color: '#64748B', fontWeight: '500' },

  visitBars: { gap: 14 },
  barRow: { flexDirection: 'row', alignItems: 'center' },
  barLeft: { flexDirection: 'row', alignItems: 'center', width: 90, gap: 8 },
  barDot: { width: 8, height: 8, borderRadius: 4 },
  barLabel: { fontSize: 12, color: '#475569', fontWeight: '500' },
  barTrack: { flex: 1, marginHorizontal: 10 },
  barBg: { height: 8, backgroundColor: '#EFEDE6', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  barCount: { fontSize: 14, fontWeight: '700', color: '#262626', width: 30, textAlign: 'right' },
});
