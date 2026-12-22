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
import { COLORS } from '../theme';
import { useCompany, kindOf } from '../services/company';
import { CountUp, Dots, Press } from '../components/ui';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { user, userName, logout } = useAuth();
  const navigation = useNavigation();
  const [collectorId, setCollectorId] = useState(null);
  const [totalDonations, setTotalDonations] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [hoursServed, setHoursServed] = useState(0);
  const [realTimeHMS, setRealTimeHMS] = useState('0 h 00');
  const [topAgents, setTopAgents] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [userProfileImage, setUserProfileImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayCount, setTodayCount] = useState(0);
  const [todayAmount, setTodayAmount] = useState(0);
  const company = useCompany(user?.collectorId);
  const K = kindOf(company);
  const dailyGoal = Number(company?.daily_goal) || (K.money ? 500 : 5);
  const timerRef = useRef(null);
  const loginStartTimeRef = useRef(Date.now());

  useEffect(() => {
    if (user?.id) fetchDashboardData();
  }, [user]);

  useEffect(() => {
    const tick = () => setRealTimeHMS(formatHMS(hoursServed + (Date.now() - loginStartTimeRef.current) / 3600000));
    tick();
    timerRef.current = setInterval(tick, 30000);
    return () => clearInterval(timerRef.current);
  }, [hoursServed]);

  function formatHMS(decimalHours) {
    if (!decimalHours || isNaN(decimalHours)) return '0 h 00';
    const totalSeconds = Math.floor(decimalHours * 3600);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${h} h ${String(m).padStart(2, '0')}`;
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
        .select('id, hours_served, company_id')
        .eq('user_id', user.id)
        .single();
      if (collectorError) throw collectorError;

      setCollectorId(collector.id);
      setHoursServed(Number(collector.hours_served || 0));

      const [{ data: donationsData }, { data: recentData }, { data: rawDonations }] = await Promise.all([
        supabase.from('donations').select('amount, created_at, status').eq('collector_id', collector.id).neq('status', 'failed'),
        supabase.from('donations').select('id, amount, created_at, donor_name, payment_method, status, kind, items').eq('collector_id', collector.id).order('created_at', { ascending: false }).limit(20),
        (() => {
          const m = new Date(); m.setDate(1); m.setHours(0, 0, 0, 0);
          let q = supabase.from('donations').select('collector_id, amount').gte('created_at', m.toISOString()).neq('status', 'failed');
          return collector.company_id ? q.eq('company_id', collector.company_id) : q;
        })(),
      ]);

      const allDonations = donationsData ?? [];
      const total = allDonations.filter((d) => d.status === 'completed').reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
      setTotalDonations(total);
      setTotalCount(allDonations.length);

      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const todayDonations = allDonations.filter(d => new Date(d.created_at) >= startOfDay);
      setTodayCount(todayDonations.length);
      const tAmount = todayDonations.reduce((s, d) => s + Number(d.amount || 0), 0);
      setTodayAmount(tAmount);

      setRecentTransactions(recentData || []);

      const grouped = (rawDonations || []).reduce((acc, d) => {
        if (!d.collector_id) return acc;
        acc[d.collector_id] = (acc[d.collector_id] || 0) + Number(d.amount || 0);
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
          <ActivityIndicator size="large" color={COLORS.ink} />
          <Text style={styles.loadingText}>Chargement…</Text>
        </View>
      </SafeAreaView>
    );
  }

  const firstName = (userName || '').split(' ')[0] || 'agent';
  const goalProgress = Math.min((K.money ? todayAmount : todayCount) / dailyGoal, 1);
  const pct = Math.round(goalProgress * 100);
  const goalText = (n) => (K.money ? money(n) : `${Math.round(n)} ${K.noun}`);
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const DOTS = 40;
  const lit = Math.round(goalProgress * DOTS);
  const money = (n) => `${Math.round(n || 0).toLocaleString('fr-CA')} $`;

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.bgTop, COLORS.bg, COLORS.bgBottom]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 110 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.ink]} tintColor={COLORS.ink} />}
        >
          {/* Top bar */}
          <View style={styles.topRow}>
            <View style={styles.logoPill}><Text style={styles.logoText}>Nova</Text></View>
            <TouchableOpacity onPress={() => navigation.navigate('profile')} accessibilityLabel="Mon profil">
              {userProfileImage ? (
                <Image source={{ uri: userProfileImage }} style={styles.avatar} />
              ) : (
                <View style={styles.avatarFallback}><Text style={styles.avatarInitials}>{getInitials(userName)}</Text></View>
              )}
              <View style={styles.onlineDot} />
            </TouchableOpacity>
          </View>

          <Text style={styles.hello}>{getGreeting()} {firstName}</Text>

          {/* Goal pills */}
          <View style={styles.pillLabels}>
            <Text style={[styles.pillLabel, { flex: Math.max(pct, 18) }]}>Aujourd'hui</Text>
            <Text style={[styles.pillLabel, { flex: Math.max(100 - pct, 18) }]}>Objectif {goalText(dailyGoal)}</Text>
          </View>
          <View style={styles.pillRow}>
            <View style={[styles.pillDark, { flex: Math.max(pct, 18) }]}><Text style={styles.pillDarkText}>{pct}%</Text></View>
            <View style={[styles.pillOutline, { flex: Math.max(100 - pct, 18) }]}><Text style={styles.pillOutlineText}>{pct >= 100 ? 'Atteint' : `Reste ${goalText(Math.max(dailyGoal - (K.money ? todayAmount : todayCount), 0))}`}</Text></View>
          </View>

          {/* Big numbers */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <CountUp value={todayCount} style={styles.statValue} />
              <Text style={styles.statLabel}>{cap(K.noun)} aujourd'hui</Text>
            </View>
            <View style={styles.stat}>
              <CountUp value={todayAmount} style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit />
              <Text style={styles.statLabel}>$ aujourd'hui</Text>
            </View>
            <View style={styles.stat}>
              <Text style={[styles.statValue, { fontSize: 22, marginTop: 14 }]} numberOfLines={1} adjustsFontSizeToFit>{realTimeHMS}</Text>
              <Text style={styles.statLabel}>En service</Text>
            </View>
          </View>

          {/* Dark card: total + dot matrix of today's goal */}
          <View style={styles.darkCard}>
            <View style={styles.darkTop}>
              <View>
                <Text style={styles.darkTitle}>{K.money ? 'Total encaissé' : `Total ${K.noun}`}</Text>
                <Text style={styles.darkSub}>{company?.name || 'Depuis vos débuts'}</Text>
              </View>
              <TouchableOpacity style={styles.darkBtn} onPress={() => navigation.navigate('Portefeuille')} accessibilityLabel="Voir le portefeuille">
                <Ionicons name="arrow-forward" size={16} color={COLORS.white} style={{ transform: [{ rotate: '-45deg' }] }} />
              </TouchableOpacity>
            </View>
            <CountUp value={K.money ? totalDonations : totalCount} format={K.money ? money : undefined} duration={1100} style={styles.darkAmount} />
            <Text style={styles.darkSub}>Objectif du jour, {pct} %</Text>
            <Dots total={DOTS} lit={lit} style={styles.dots} dotStyle={styles.dot} onStyle={styles.dotOn} />
          </View>

          {/* Actions */}
          <View style={styles.actionRow}>
            <Press style={[styles.action, { backgroundColor: COLORS.yellow }]} onPress={() => navigation.navigate('Missions')} accessibilityRole="button">
              <View style={styles.actionIcon}><Ionicons name="map-outline" size={20} color={COLORS.ink} /></View>
              <Text style={styles.actionTitle}>Missions</Text>
              <Text style={styles.actionSub}>Voir la carte</Text>
            </Press>
            <Press style={[styles.action, { backgroundColor: COLORS.white }]} onPress={() => navigation.navigate('Portefeuille')} accessibilityRole="button">
              <View style={[styles.actionIcon, { backgroundColor: COLORS.bg }]}><MaterialIcons name="account-balance-wallet" size={20} color={COLORS.ink} /></View>
              <Text style={styles.actionTitle}>Portefeuille</Text>
              <Text style={styles.actionSub}>Mes gains</Text>
            </Press>
          </View>

          {/* Top collectors */}
          {topAgents.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>Meilleurs ce mois-ci</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Stats')}><Text style={styles.seeAll}>Voir tout</Text></TouchableOpacity>
              </View>
              {topAgents.map((agent, index) => (
                <View key={agent.collector_id} style={[styles.row, index === topAgents.length - 1 && { borderBottomWidth: 0 }]}>
                  <Text style={styles.rank}>{index + 1}</Text>
                  {agent.profile_image ? (
                    <Image source={{ uri: agent.profile_image }} style={styles.rowAvatar} />
                  ) : (
                    <View style={[styles.rowAvatar, styles.rowAvatarFallback]}><Text style={styles.rowInitials}>{getInitials(agent.full_name)}</Text></View>
                  )}
                  <Text style={styles.rowName} numberOfLines={1}>{agent.full_name}</Text>
                  <View style={[styles.amountPill, index === 0 && { backgroundColor: COLORS.yellow }]}>
                    <Text style={styles.amountPillText}>{money(agent.total_amount)}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Recent donations */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Activité récente</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Portefeuille')}><Text style={styles.seeAll}>Voir tout</Text></TouchableOpacity>
            </View>
            {recentTransactions.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>Rien d'enregistré pour l'instant</Text>
                <Text style={styles.emptySub}>Ouvrez vos missions pour commencer la tournée.</Text>
              </View>
            ) : (
              recentTransactions.slice(0, 6).map((tx, idx, arr) => {
                const cash = tx.payment_method === 'Espèces';
                return (
                  <View key={tx.id ?? idx} style={[styles.row, idx === arr.length - 1 && { borderBottomWidth: 0 }]}>
                    <View style={[styles.txIcon, cash ? { backgroundColor: COLORS.ink } : { backgroundColor: COLORS.yellow }]}>
                      <Ionicons name={cash ? 'cash-outline' : 'card-outline'} size={18} color={cash ? COLORS.white : COLORS.ink} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.rowName} numberOfLines={1}>{tx.donor_name || (tx.kind === 'donation' || !tx.kind ? 'Don anonyme' : 'Client sans nom')}</Text>
                      <Text style={styles.rowMeta}>{[tx.items?.[0]?.name, tx.payment_method, new Date(tx.created_at).toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })].filter(Boolean).join(', ')}</Text>
                    </View>
                    {tx.kind !== 'lead' && <Text style={[styles.txAmount, tx.status === 'pending' && { color: COLORS.textMuted }]}>{money(tx.amount)}</Text>}
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: COLORS.textMuted, fontSize: 14 },

  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  logoPill: { height: 40, paddingHorizontal: 20, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(38,38,38,0.3)', justifyContent: 'center' },
  logoText: { fontSize: 17, fontWeight: '300', color: COLORS.ink },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  avatarFallback: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.yellow, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { fontSize: 15, fontWeight: '600', color: COLORS.ink },
  onlineDot: { position: 'absolute', right: 0, bottom: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.success, borderWidth: 2, borderColor: COLORS.white },

  hello: { fontSize: 38, fontWeight: '200', color: COLORS.ink, letterSpacing: -1, marginTop: 24 },

  pillLabels: { flexDirection: 'row', gap: 8, marginTop: 18 },
  pillLabel: { fontSize: 12, color: COLORS.textMuted, paddingLeft: 4 },
  pillRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  pillDark: { height: 40, borderRadius: 999, backgroundColor: COLORS.ink, justifyContent: 'center', paddingHorizontal: 16 },
  pillDarkText: { color: COLORS.white, fontSize: 14 },
  pillOutline: { height: 40, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(38,38,38,0.4)', justifyContent: 'center', paddingHorizontal: 16 },
  pillOutlineText: { color: COLORS.ink, fontSize: 14 },

  statsRow: { flexDirection: 'row', marginTop: 22, gap: 8 },
  stat: { flex: 1 },
  statValue: { fontSize: 44, fontWeight: '200', color: COLORS.ink, letterSpacing: -1.5 },
  statLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },

  darkCard: { backgroundColor: COLORS.ink, borderRadius: 28, padding: 20, marginTop: 22 },
  darkTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  darkTitle: { color: COLORS.white, fontSize: 17 },
  darkSub: { color: 'rgba(255,255,255,0.55)', fontSize: 12, marginTop: 4, maxWidth: 230 },
  darkBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  darkAmount: { color: COLORS.white, fontSize: 40, fontWeight: '200', letterSpacing: -1, marginTop: 14 },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  dot: { width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.14)' },
  dotOn: { backgroundColor: COLORS.yellow },

  actionRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  action: { flex: 1, borderRadius: 24, padding: 18, minHeight: 128 },
  actionIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  actionTitle: { fontSize: 17, fontWeight: '500', color: COLORS.ink },
  actionSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },

  card: { backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 24, padding: 18, marginTop: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardTitle: { fontSize: 17, color: COLORS.ink },
  seeAll: { fontSize: 13, color: COLORS.ink, textDecorationLine: 'underline' },

  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderStyle: 'dashed', borderBottomColor: COLORS.line },
  rank: { width: 16, fontSize: 13, color: COLORS.textMuted },
  rowAvatar: { width: 36, height: 36, borderRadius: 18 },
  rowAvatarFallback: { backgroundColor: COLORS.butter, alignItems: 'center', justifyContent: 'center' },
  rowInitials: { fontSize: 12, fontWeight: '600', color: COLORS.ink },
  rowName: { flex: 1, fontSize: 14, color: COLORS.ink },
  rowMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  amountPill: { paddingHorizontal: 12, height: 28, borderRadius: 999, borderWidth: 1, borderColor: COLORS.line, justifyContent: 'center' },
  amountPillText: { fontSize: 13, color: COLORS.ink },

  txIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  txAmount: { fontSize: 14, fontWeight: '500', color: COLORS.ink },

  empty: { paddingVertical: 20, alignItems: 'center' },
  emptyText: { fontSize: 15, color: COLORS.ink },
  emptySub: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, textAlign: 'center' },
});
