import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image, Dimensions,
  ActivityIndicator, TouchableOpacity, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { user, userName, logout } = useAuth();
  const navigation = useNavigation();
  const [collectorId, setCollectorId] = useState(null);
  const [totalDonations, setTotalDonations] = useState(0);
  const [hoursServed, setHoursServed] = useState(0);
  const [realTimeHMS, setRealTimeHMS] = useState('0h 0m 0s');
  const [topAgents, setTopAgents] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [userProfileImage, setUserProfileImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayCount, setTodayCount] = useState(0);
  const [todayAmount, setTodayAmount] = useState(0);
  const [goalProgress, setGoalProgress] = useState(0.35);
  const [dailyGoal] = useState(500);
  const timerRef = useRef(null);
  const loginStartTimeRef = useRef(Date.now());

  useEffect(() => {
    if (user?.id) fetchDashboardData();
  }, [user]);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      const diffMs = Date.now() - loginStartTimeRef.current;
      const diffHours = diffMs / (1000 * 60 * 60);
      setRealTimeHMS(formatHMS(hoursServed + diffHours));
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [hoursServed]);

  function formatHMS(decimalHours) {
    if (!decimalHours || isNaN(decimalHours)) return '0h 0m 0s';
    const totalSeconds = Math.floor(decimalHours * 3600);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h}h ${m}m ${s}s`;
  }

  async function fetchDashboardData() {
    try {
      const [userRes] = await Promise.all([
        supabase.from('users').select('profile_image').eq('id', user?.id).single(),
      ]);
      if (!userRes.error) {
        const img = userRes.data?.profile_image?.trim();
        setUserProfileImage(img && img !== '' ? img : null);
      }

      const { data: collector, error: collectorError } = await supabase
        .from('collectors')
        .select('id, hours_served')
        .eq('user_id', user.id)
        .single();
      if (collectorError) throw collectorError;

      setCollectorId(collector.id);
      setHoursServed(Number(collector.hours_served || 0));

      const [{ data: donationsData }, { data: recentData }, { data: rawDonations }] = await Promise.all([
        supabase.from('donations').select('amount, created_at').eq('collector_id', collector.id),
        supabase.from('donations').select('*').eq('collector_id', collector.id).order('created_at', { ascending: false }).limit(20),
        supabase.from('donations').select('collector_id, amount'),
      ]);

      const allDonations = donationsData ?? [];
      const total = allDonations.reduce((acc, curr) => acc + (curr.amount || 0), 0);
      setTotalDonations(total);

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const todayDonations = allDonations.filter(d => new Date(d.created_at) >= startOfDay);
      setTodayCount(todayDonations.length);
      const tAmount = todayDonations.reduce((s, d) => s + (d.amount || 0), 0);
      setTodayAmount(tAmount);
      setGoalProgress(Math.min(tAmount / dailyGoal, 1));

      setRecentTransactions(recentData || []);

      const grouped = (rawDonations || []).reduce((acc, d) => {
        if (!d.collector_id) return acc;
        acc[d.collector_id] = (acc[d.collector_id] || 0) + (d.amount || 0);
        return acc;
      }, {});

      const topArray = Object.entries(grouped)
        .map(([collector_id, total_amount]) => ({ collector_id, total_amount }))
        .sort((a, b) => b.total_amount - a.total_amount)
        .slice(0, 5);

      const topIds = topArray.map(t => parseInt(t.collector_id)).filter(Boolean);
      const { data: collectorsData = [] } = await supabase.from('collectors').select('id, user_id').in('id', topIds);
      const userIds = collectorsData.map(c => c.user_id).filter(Boolean);
      const { data: usersData = [] } = await supabase.from('users').select('id, full_name, profile_image').in('id', userIds);

      const merged = topArray.map(top => {
        const col = collectorsData.find(c => c.id === parseInt(top.collector_id));
        const u = usersData.find(u => u.id === col?.user_id);
        return {
          collector_id: top.collector_id,
          full_name: u?.full_name || 'Inconnu',
          profile_image: u?.profile_image?.trim() || null,
          total_amount: top.total_amount,
        };
      });
      setTopAgents(merged);
    } catch (err) {
      console.error('Erreur chargement:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  const onRefresh = () => { setRefreshing(true); fetchDashboardData(); };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bonjour';
    if (h < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const MEDAL_COLORS = ['#F59E0B', '#94A3B8', '#CD7F32', '#6366F1', '#64748B'];
  const MEDAL_ICONS = ['trophy', 'medal', 'medal', 'star', 'star'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#10B981']} />}
      >
        {/* Dark Hero Header */}
        <View style={styles.header}>
          <LinearGradient
            colors={['#0F172A', '#1E293B']}
            style={styles.headerGradient}
          >
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>{getGreeting()}</Text>
                <Text style={styles.userName}>{userName}</Text>
              </View>
              <TouchableOpacity
                style={styles.avatarWrap}
                onPress={() => navigation.navigate('profile')}
              >
                {userProfileImage ? (
                  <Image source={{ uri: userProfileImage }} style={styles.avatar} />
                ) : (
                  <LinearGradient colors={['#10B981', '#059669']} style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarInitials}>{getInitials(userName)}</Text>
                  </LinearGradient>
                )}
                <View style={styles.onlineDot} />
              </TouchableOpacity>
            </View>

            {/* Balance Card */}
            <View style={styles.balanceCard}>
              <View style={styles.balanceTop}>
                <Text style={styles.balanceLabel}>Total collecté</Text>
                <View style={styles.balanceBadge}>
                  <Ionicons name="trending-up" size={12} color="#10B981" />
                  <Text style={styles.balanceBadgeText}>+2.5%</Text>
                </View>
              </View>
              <Text style={styles.balanceAmount}>${totalDonations.toLocaleString()}</Text>

              {/* Daily Goal Progress */}
              <View style={styles.goalSection}>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalLabel}>Objectif journalier</Text>
                  <Text style={styles.goalValue}>${todayAmount.toFixed(0)} / ${dailyGoal}</Text>
                </View>
                <View style={styles.goalBarBg}>
                  <LinearGradient
                    colors={['#10B981', '#059669']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.goalBarFill, { width: `${goalProgress * 100}%` }]}
                  />
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Quick Stats Row */}
        <View style={styles.quickStats}>
          <View style={styles.quickItem}>
            <View style={[styles.quickIcon, { backgroundColor: '#10B98115' }]}>
              <Ionicons name="wallet" size={20} color="#10B981" />
            </View>
            <Text style={styles.quickValue}>${todayAmount.toFixed(0)}</Text>
            <Text style={styles.quickLabel}>Aujourd'hui</Text>
          </View>
          <View style={styles.quickDivider} />
          <View style={styles.quickItem}>
            <View style={[styles.quickIcon, { backgroundColor: '#6366F115' }]}>
              <Ionicons name="people" size={20} color="#6366F1" />
            </View>
            <Text style={styles.quickValue}>{todayCount}</Text>
            <Text style={styles.quickLabel}>Dons</Text>
          </View>
          <View style={styles.quickDivider} />
          <View style={styles.quickItem}>
            <View style={[styles.quickIcon, { backgroundColor: '#F59E0B15' }]}>
              <Ionicons name="time" size={20} color="#F59E0B" />
            </View>
            <Text style={styles.quickValue} numberOfLines={1}>{realTimeHMS}</Text>
            <Text style={styles.quickLabel}>En service</Text>
          </View>
        </View>

        {/* Action Cards */}
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Missions')} activeOpacity={0.8}>
            <LinearGradient colors={['#10B981', '#059669']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.actionGradient}>
              <View style={styles.actionIconWrap}>
                <Ionicons name="map" size={22} color="#FFF" />
              </View>
              <Text style={styles.actionTitle}>Missions</Text>
              <Text style={styles.actionSub}>Voir la carte</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Portefeuille')} activeOpacity={0.8}>
            <LinearGradient colors={['#6366F1', '#4F46E5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.actionGradient}>
              <View style={styles.actionIconWrap}>
                <MaterialIcons name="account-balance-wallet" size={22} color="#FFF" />
              </View>
              <Text style={styles.actionTitle}>Portefeuille</Text>
              <Text style={styles.actionSub}>Mes revenus</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Top Collectors */}
        {topAgents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Top Collecteurs</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Stats')}>
                <Text style={styles.seeAll}>Voir tout</Text>
              </TouchableOpacity>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {topAgents.map((agent, index) => (
                <View key={agent.collector_id} style={styles.topCard}>
                  <View style={[styles.rankBadge, { backgroundColor: MEDAL_COLORS[index] || '#64748B' }]}>
                    <Text style={styles.rankText}>#{index + 1}</Text>
                  </View>
                  {agent.profile_image ? (
                    <Image source={{ uri: agent.profile_image }} style={styles.topAvatar} />
                  ) : (
                    <View style={styles.topAvatarFallback}>
                      <Text style={styles.topInitials}>{getInitials(agent.full_name)}</Text>
                    </View>
                  )}
                  <Text style={styles.topName} numberOfLines={1}>{agent.full_name}</Text>
                  <Text style={styles.topAmount}>${agent.total_amount.toLocaleString()}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Dernières transactions</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Portefeuille')}>
              <Text style={styles.seeAll}>Voir tout</Text>
            </TouchableOpacity>
          </View>

          {recentTransactions.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconWrap}>
                <Ionicons name="receipt-outline" size={32} color="#64748B" />
              </View>
              <Text style={styles.emptyText}>Aucune transaction</Text>
              <Text style={styles.emptySubtext}>Vos transactions apparaîtront ici</Text>
            </View>
          ) : (
            recentTransactions.slice(0, 6).map((tx, idx) => (
              <View key={idx} style={styles.txCard}>
                <View style={styles.txLeft}>
                  <View style={[styles.txIconWrap, {
                    backgroundColor: tx.payment_method === 'Espèces' ? '#10B98110' : '#6366F110'
                  }]}>
                    <Ionicons
                      name={tx.payment_method === 'Espèces' ? 'cash-outline' : 'card-outline'}
                      size={20}
                      color={tx.payment_method === 'Espèces' ? '#10B981' : '#6366F1'}
                    />
                  </View>
                  <View>
                    <Text style={styles.txName}>{tx.donor_name || 'Donateur'}</Text>
                    <Text style={styles.txMethod}>{tx.payment_method || 'Inconnu'}</Text>
                  </View>
                </View>
                <View style={styles.txRight}>
                  <Text style={styles.txAmount}>+${(tx.amount || 0).toFixed(2)}</Text>
                  <Text style={styles.txDate}>{new Date(tx.created_at).toLocaleDateString('fr-CA')}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: '#64748B', fontSize: 14 },

  // Header
  header: { overflow: 'hidden' },
  headerGradient: { paddingTop: 8, paddingBottom: 24, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },
  userName: { fontSize: 22, fontWeight: '700', color: '#F8FAFC', marginTop: 2 },
  avatarWrap: { position: 'relative' },
  avatar: { width: 48, height: 48, borderRadius: 16, borderWidth: 2, borderColor: 'rgba(16,185,129,0.3)' },
  avatarPlaceholder: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  onlineDot: { position: 'absolute', bottom: -1, right: -1, width: 14, height: 14, borderRadius: 7, backgroundColor: '#10B981', borderWidth: 2.5, borderColor: '#0F172A' },

  // Balance Card
  balanceCard: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  balanceTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  balanceLabel: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },
  balanceBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(16,185,129,0.12)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  balanceBadgeText: { fontSize: 11, color: '#10B981', fontWeight: '600' },
  balanceAmount: { fontSize: 36, fontWeight: '800', color: '#F8FAFC', letterSpacing: -1, marginBottom: 16 },

  goalSection: {},
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  goalLabel: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  goalValue: { fontSize: 12, color: '#CBD5E1', fontWeight: '600' },
  goalBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' },
  goalBarFill: { height: 6, borderRadius: 3 },

  // Quick Stats
  quickStats: {
    flexDirection: 'row', marginHorizontal: 16, marginTop: 16,
    backgroundColor: '#FFF', borderRadius: 20, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 3,
  },
  quickItem: { flex: 1, alignItems: 'center', gap: 6 },
  quickIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  quickValue: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  quickLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
  quickDivider: { width: 1, height: 44, backgroundColor: '#F1F5F9' },

  // Action Cards
  actionRow: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 16, gap: 12 },
  actionCard: { flex: 1, borderRadius: 20, overflow: 'hidden', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
  actionGradient: { padding: 18, minHeight: 120 },
  actionIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  actionTitle: { fontSize: 17, fontWeight: '700', color: '#FFF' },
  actionSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4, fontWeight: '500' },

  // Sections
  section: { marginTop: 24, paddingHorizontal: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  seeAll: { fontSize: 13, color: '#10B981', fontWeight: '600' },

  // Top agents
  topCard: {
    backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginRight: 12,
    alignItems: 'center', width: 120, elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  rankBadge: { position: 'absolute', top: 8, right: 8, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  rankText: { fontSize: 10, fontWeight: '700', color: '#FFF' },
  topAvatar: { width: 50, height: 50, borderRadius: 16, marginBottom: 8 },
  topAvatarFallback: {
    width: 50, height: 50, borderRadius: 16, marginBottom: 8,
    backgroundColor: '#F0FDF4', alignItems: 'center', justifyContent: 'center',
  },
  topInitials: { fontSize: 16, fontWeight: '700', color: '#10B981' },
  topName: { fontWeight: '600', fontSize: 12, color: '#334155', marginBottom: 4, textAlign: 'center' },
  topAmount: { fontWeight: '700', fontSize: 14, color: '#10B981' },

  // Transactions
  emptyCard: {
    backgroundColor: '#FFF', borderRadius: 18, padding: 32, alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  emptyIconWrap: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyText: { fontSize: 15, fontWeight: '600', color: '#475569' },
  emptySubtext: { fontSize: 12, color: '#94A3B8' },

  txCard: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: 16, padding: 14, marginBottom: 8,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  txLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  txIconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  txName: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  txMethod: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  txRight: { alignItems: 'flex-end' },
  txAmount: { fontSize: 15, fontWeight: '700', color: '#10B981' },
  txDate: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
});
