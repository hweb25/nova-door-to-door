import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';
import { useCompany, kindOf } from '../services/company';
import { Animated } from 'react-native';
import { Screen, Title, Segments, Card, Big, Empty, money, useGrow } from '../components/ui';

const RANGES = [{ key: 7, label: '7 jours' }, { key: 30, label: '30 jours' }];
const OUT = [
  { key: 'accepted', label: 'Oui', color: COLORS.ink },
  { key: 'later', label: 'À revoir', color: COLORS.yellow },
  { key: 'absent', label: 'Absent', color: '#C9C5B9' },
  { key: 'refused', label: 'Non', color: '#E3DFD3' },
];

export default function StatsScreen() {
  const { user } = useAuth();
  const collectorId = user?.collectorId;
  const company = useCompany(collectorId);
  const K = kindOf(company);
  const [range, setRange] = useState(7);
  const [visits, setVisits] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!collectorId) { setLoading(false); return; }
    const from = new Date(); from.setDate(from.getDate() - 29); from.setHours(0, 0, 0, 0);
    const [v, d] = await Promise.all([
      supabase.from('address_visits').select('outcome, created_at').eq('collector_id', collectorId).gte('created_at', from.toISOString()).limit(5000),
      supabase.from('donations').select('amount, status, created_at').eq('collector_id', collectorId).gte('created_at', from.toISOString()).limit(5000),
    ]);
    if (!v.error) setVisits(v.data || []);
    if (!d.error) setSales(d.data || []);
    setLoading(false);
    setRefreshing(false);
  }, [collectorId]);

  useEffect(() => { load(); }, [load]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const st = useMemo(() => {
    const from = new Date(); from.setDate(from.getDate() - (range - 1)); from.setHours(0, 0, 0, 0);
    const vs = visits.filter((x) => new Date(x.created_at) >= from);
    const ss = sales.filter((x) => new Date(x.created_at) >= from && x.status !== 'failed');
    const counts = Object.fromEntries(OUT.map((o) => [o.key, vs.filter((x) => x.outcome === o.key).length]));
    const answered = vs.length - counts.absent;
    const amount = ss.reduce((a, x) => a + Number(x.amount || 0), 0);

    // Days, oldest first.
    const days = [];
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0, 0, 0, 0);
      const next = new Date(d); next.setDate(d.getDate() + 1);
      const dv = vs.filter((x) => { const t = new Date(x.created_at); return t >= d && t < next; });
      days.push({ d, doors: dv.length, yes: dv.filter((x) => x.outcome === 'accepted').length });
    }

    // Best two-hour window for a yes, once there is enough to say.
    const byHour = {};
    vs.forEach((x) => {
      const h = new Date(x.created_at).getHours();
      const slot = h - (h % 2);
      byHour[slot] = byHour[slot] || { n: 0, yes: 0 };
      byHour[slot].n++;
      if (x.outcome === 'accepted') byHour[slot].yes++;
    });
    const best = Object.entries(byHour).filter(([, v]) => v.n >= 8).sort((a, b) => b[1].yes / b[1].n - a[1].yes / a[1].n)[0];

    return {
      doors: vs.length, counts, amount, sales: ss.length, days,
      rate: answered > 0 ? Math.round((counts.accepted / answered) * 100) : null,
      perDoor: vs.length ? amount / vs.length : 0,
      best: best ? { from: +best[0], rate: Math.round((best[1].yes / best[1].n) * 100) } : null,
    };
  }, [visits, sales, range]);

  const peak = Math.max(1, ...st.days.map((d) => d.doors));
  const showEvery = range === 7 ? 1 : 5;

  return (
    <Screen loading={loading} refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }}>
      <Title>Statistiques</Title>
      <Segments value={range} onChange={setRange} options={RANGES} />

      <View style={s.bigRow}>
        <Big value={st.doors} label="Portes frappées" />
        <Big value={st.rate == null ? '—' : st.rate} format={(n) => `${Math.round(n)} %`} label="Disent oui" />
        <Big value={K.money ? st.amount : st.sales} format={K.money ? money : undefined} label={K.money ? 'Encaissé' : cap(K.noun)} small />
      </View>

      <Card title="Portes par jour" right={`${st.counts.accepted} oui`}>
        {st.doors === 0 ? (
          <Empty title="Pas encore de visites">Chaque porte enregistrée dans Missions s’ajoute ici.</Empty>
        ) : (
          <>
            <View style={s.chart}>
              {st.days.map((d, i) => (
                <Bar key={`${range}-${i}`} i={i} doors={d.doors} yes={d.yes} peak={peak} />
              ))}
            </View>
            <View style={s.axis}>
              {st.days.map((d, i) => (
                <Text key={i} style={s.axisText}>
                  {i % showEvery === 0 || i === st.days.length - 1 ? (range === 7 ? d.d.toLocaleDateString('fr-CA', { weekday: 'narrow' }) : d.d.getDate()) : ''}
                </Text>
              ))}
            </View>
            <View style={s.legend}>
              <View style={[s.key, { backgroundColor: COLORS.line }]} /><Text style={s.legendText}>Portes</Text>
              <View style={[s.key, { backgroundColor: COLORS.ink, marginLeft: 14 }]} /><Text style={s.legendText}>Oui</Text>
            </View>
          </>
        )}
      </Card>

      {st.doors > 0 && (
        <Card title="Réponses">
          <View style={s.stack}>
            {OUT.map((o) => st.counts[o.key] ? <View key={o.key} style={{ flex: st.counts[o.key], backgroundColor: o.color }} /> : null)}
          </View>
          {OUT.map((o) => (
            <View key={o.key} style={s.outRow}>
              <View style={[s.key, { backgroundColor: o.color }]} />
              <Text style={s.outLabel}>{o.label}</Text>
              <Text style={s.outValue}>{st.counts[o.key]}</Text>
              <Text style={s.outPct}>{Math.round((st.counts[o.key] / st.doors) * 100)} %</Text>
            </View>
          ))}
        </Card>
      )}

      {st.doors > 0 && (
        <View style={s.tip}>
          <Text style={s.tipTitle}>
            {st.best ? `Votre meilleur créneau : ${st.best.from} h à ${st.best.from + 2} h` : 'Votre meilleur créneau'}
          </Text>
          <Text style={s.tipText}>
            {st.best
              ? `${st.best.rate} % de oui sur cette tranche. Gardez vos rues les plus prometteuses pour ce moment-là.`
              : 'Il faut une dizaine de visites sur une même tranche horaire pour le calculer.'}
          </Text>
          {K.money && st.perDoor > 0 && <Text style={s.tipText}>Chaque porte frappée vous rapporte en moyenne {money(st.perDoor)}.</Text>}
        </View>
      )}
    </Screen>
  );
}

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

function Bar({ i, doors, yes, peak }) {
  const g = useGrow(doors / peak, i * 30, 650);
  return (
    <View style={s.col}>
      <Animated.View style={[s.bar, { height: g.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}>
        <View style={[s.barYes, { height: doors ? `${(yes / doors) * 100}%` : 0 }]} />
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  bigRow: { flexDirection: 'row', gap: 8, marginTop: 20, marginBottom: 6 },
  chart: { height: 140, flexDirection: 'row', alignItems: 'flex-end', gap: 3, marginTop: 8 },
  col: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { backgroundColor: COLORS.line, borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end', minHeight: 3 },
  barYes: { backgroundColor: COLORS.ink, borderRadius: 6 },
  axis: { flexDirection: 'row', gap: 3, marginTop: 6 },
  axisText: { flex: 1, textAlign: 'center', fontSize: 11, color: COLORS.textMuted },
  legend: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  legendText: { fontSize: 12, color: COLORS.textMuted, marginLeft: 6 },
  key: { width: 10, height: 10, borderRadius: 5 },
  stack: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', gap: 2, marginBottom: 8 },
  outRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  outLabel: { flex: 1, fontSize: 14, color: COLORS.ink, marginLeft: 10 },
  outValue: { fontSize: 14, color: COLORS.ink, width: 44, textAlign: 'right' },
  outPct: { fontSize: 13, color: COLORS.textMuted, width: 52, textAlign: 'right' },
  tip: { backgroundColor: COLORS.butter, borderRadius: 24, padding: 18, marginTop: 12 },
  tipTitle: { fontSize: 16, color: COLORS.ink },
  tipText: { fontSize: 13, color: COLORS.ink, opacity: 0.75, marginTop: 6, lineHeight: 19 },
});
