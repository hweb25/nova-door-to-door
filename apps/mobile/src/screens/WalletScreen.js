import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import { COLORS } from '../theme';
import { useCompany, kindOf } from '../services/company';
import { Screen, Title, Segments, Card, Big, Empty, money, dayLabel, ui, CountUp } from '../components/ui';

const PERIODS = [
  { key: 'day', label: "Aujourd'hui" },
  { key: 'week', label: '7 jours' },
  { key: 'month', label: 'Ce mois' },
];

function since(period) {
  const d = new Date();
  if (period === 'day') d.setHours(0, 0, 0, 0);
  else if (period === 'week') { d.setDate(d.getDate() - 6); d.setHours(0, 0, 0, 0); }
  else { d.setDate(1); d.setHours(0, 0, 0, 0); }
  return d;
}

export default function WalletScreen() {
  const { user } = useAuth();
  const collectorId = user?.collectorId;
  const company = useCompany(collectorId);
  const K = kindOf(company);
  const rate = company?.commission_rate ?? 0;

  const [rows, setRows] = useState([]);
  const [period, setPeriod] = useState('month');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!collectorId) { setLoading(false); return; }
    const from = new Date(); from.setMonth(from.getMonth() - 2); from.setDate(1);
    const { data, error: e } = await supabase
      .from('donations')
      .select('id, amount, created_at, donor_name, payment_method, status, kind, items, appointment_at')
      .eq('collector_id', collectorId)
      .gte('created_at', from.toISOString())
      .order('created_at', { ascending: false })
      .limit(500);
    setError(e ? 'Impossible de charger vos opérations. Tirez pour réessayer.' : null);
    if (!e) setRows(data || []);
    setLoading(false);
    setRefreshing(false);
  }, [collectorId]);

  useEffect(() => { load(); }, [load]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const inPeriod = useMemo(() => {
    const s = since(period);
    return rows.filter((r) => new Date(r.created_at) >= s);
  }, [rows, period]);

  const done = inPeriod.filter((r) => r.status === 'completed');
  const pending = inPeriod.filter((r) => r.status === 'pending');
  const total = done.reduce((s, r) => s + Number(r.amount || 0), 0);
  const pendingTotal = pending.reduce((s, r) => s + Number(r.amount || 0), 0);
  const earned = total * rate;

  const groups = useMemo(() => {
    const m = new Map();
    for (const r of inPeriod) {
      const k = new Date(r.created_at).toDateString();
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(r);
    }
    return [...m.entries()];
  }, [inPeriod]);

  const periodWord = period === 'day' ? "aujourd'hui" : period === 'week' ? 'sur 7 jours' : 'ce mois-ci';

  return (
    <Screen loading={loading} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <Title sub={company?.name}>Portefeuille</Title>
      <Segments value={period} onChange={setPeriod} options={PERIODS} />

      <View style={s.hero}>
        {K.money ? (
          <>
            <Text style={s.heroLabel}>Vos gains {periodWord}</Text>
            <CountUp value={earned} format={money} style={s.heroValue} numberOfLines={1} adjustsFontSizeToFit />
            <Text style={s.heroSub}>
              {rate > 0 ? `${Math.round(rate * 100)} % de ${money(total)} encaissés` : `${money(total)} encaissés`}
            </Text>
          </>
        ) : (
          <>
            <Text style={s.heroLabel}>{cap(K.noun)} {periodWord}</Text>
            <CountUp value={done.length + pending.length} style={s.heroValue} />
            <Text style={s.heroSub}>{company?.kind === 'subscription' ? `${money(total)} de forfaits mensuels signés` : 'Rendez-vous transmis au bureau'}</Text>
          </>
        )}
      </View>

      <View style={s.bigRow}>
        <Big value={done.length} label={K.money ? 'Encaissés' : 'Confirmés'} />
        <Big value={pending.length} label="En attente" />
        <Big value={done.length ? total / done.length : '—'} format={money} label="Panier moyen" small />
      </View>

      {pending.length > 0 && K.money && (
        <View style={s.notice}>
          <Text style={s.noticeText}>
            {money(pendingTotal)} en attente : virements pas encore reçus par le bureau. Ils comptent dans vos gains dès leur réception.
          </Text>
        </View>
      )}

      {error && <Text style={s.error}>{error}</Text>}

      <Card title="Opérations" right={inPeriod.length ? String(inPeriod.length) : undefined}>
        {!groups.length ? (
          <Empty title={`Aucune opération ${periodWord}`}>Ce que vous enregistrez pendant la tournée apparaît ici.</Empty>
        ) : groups.map(([day, list]) => (
          <View key={day}>
            <View style={s.dayRow}>
              <Text style={s.day}>{dayLabel(list[0].created_at)}</Text>
              {K.money && <Text style={s.dayTotal}>{money(list.filter((r) => r.status === 'completed').reduce((a, r) => a + Number(r.amount || 0), 0))}</Text>}
            </View>
            {list.map((r) => (
              <View key={r.id} style={[ui.row, s.row]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.who} numberOfLines={1}>{r.donor_name || (r.kind === 'donation' ? 'Don anonyme' : 'Client sans nom')}</Text>
                  <Text style={s.meta} numberOfLines={1}>{detail(r)}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  {r.kind !== 'lead' && <Text style={[s.amount, r.status !== 'completed' && { color: COLORS.textMuted }]}>{money(r.amount)}</Text>}
                  {r.status === 'pending' && <Text style={s.pending}>{r.kind === 'lead' ? 'À rappeler' : 'En attente'}</Text>}
                  {r.status === 'failed' && <Text style={[s.pending, { color: '#B42318' }]}>Annulé</Text>}
                </View>
              </View>
            ))}
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const time = (d) => new Date(d).toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });

function detail(r) {
  const parts = [time(r.created_at)];
  if (Array.isArray(r.items) && r.items.length) parts.push(r.items.map((i) => (i.qty > 1 ? `${i.qty} × ${i.name}` : i.name)).join(', '));
  if (r.kind === 'lead' && r.appointment_at) parts.push(`RDV ${new Date(r.appointment_at).toLocaleString('fr-CA', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`);
  else if (r.payment_method) parts.push(r.payment_method);
  return parts.join(', ');
}

const s = StyleSheet.create({
  hero: { backgroundColor: COLORS.ink, borderRadius: 28, padding: 22, marginTop: 16 },
  heroLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 13 },
  heroValue: { color: COLORS.yellow, fontSize: 52, fontWeight: '200', letterSpacing: -1.5, marginTop: 6 },
  heroSub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 4 },
  bigRow: { flexDirection: 'row', gap: 8, marginTop: 20 },
  notice: { backgroundColor: COLORS.butter, borderRadius: 18, padding: 14, marginTop: 14 },
  noticeText: { fontSize: 13, color: COLORS.ink, lineHeight: 19 },
  error: { color: '#B42318', fontSize: 13, marginTop: 12 },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, marginBottom: 2 },
  day: { fontSize: 13, color: COLORS.textMuted },
  dayTotal: { fontSize: 13, color: COLORS.ink },
  row: { paddingVertical: 10 },
  who: { fontSize: 15, color: COLORS.ink },
  meta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  amount: { fontSize: 15, color: COLORS.ink },
  pending: { fontSize: 11, color: '#9A6700', marginTop: 2 },
});
