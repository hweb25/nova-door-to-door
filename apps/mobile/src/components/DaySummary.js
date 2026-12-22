// End-of-day summary: what the agent did today, compared with their own recent days.
import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';
import { COLORS } from '../theme';
import { kindOf } from '../services/company';
import { summarize, formatDuration } from '../services/workTime';
import { CountUp, PopIn, money } from './ui';

async function load(collectorId) {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const week = new Date(start); week.setDate(week.getDate() - 7);
  const [v, d, w] = await Promise.all([
    supabase.from('address_visits').select('outcome, created_at').eq('collector_id', collectorId).gte('created_at', week.toISOString()).limit(5000),
    supabase.from('donations').select('amount, status, created_at').eq('collector_id', collectorId).gte('created_at', week.toISOString()).neq('status', 'failed').limit(5000),
    supabase.from('work_events').select('kind, reason, at').eq('collector_id', collectorId).gte('at', start.toISOString()).order('at'),
  ]);
  const visits = v.data || [], sales = d.data || [];
  const isToday = (x) => new Date(x.created_at) >= start;
  const tv = visits.filter(isToday), ts = sales.filter(isToday);
  const pastDays = new Set(visits.filter((x) => !isToday(x)).map((x) => new Date(x.created_at).toDateString())).size || 1;
  const pastDoors = visits.filter((x) => !isToday(x)).length / pastDays;
  const pastAmount = sales.filter((x) => !isToday(x)).reduce((a, x) => a + Number(x.amount || 0), 0) / pastDays;
  const yes = tv.filter((x) => x.outcome === 'accepted').length;
  const answered = tv.filter((x) => x.outcome !== 'absent').length;
  const hours = {};
  tv.forEach((x) => { if (x.outcome === 'accepted') { const h = new Date(x.created_at).getHours(); hours[h] = (hours[h] || 0) + 1; } });
  const bestHour = yes >= 3 ? Object.entries(hours).sort((a, b) => b[1] - a[1])[0] : null;
  const work = summarize(w.data || []);
  return {
    doors: tv.length, yes, rate: answered ? Math.round((yes / answered) * 100) : null,
    amount: ts.reduce((a, x) => a + Number(x.amount || 0), 0), count: ts.length,
    pastDoors, pastAmount, worked: work.worked, onBreak: work.onBreak,
    bestHour: bestHour ? Number(bestHour[0]) : null,
    callbacks: tv.filter((x) => x.outcome === 'later').length,
  };
}

function delta(now, past) {
  if (!past || past < 1) return null;
  const p = Math.round(((now - past) / past) * 100);
  return p;
}

export default function DaySummary({ visible, onClose, collectorId, company, firstName }) {
  const K = kindOf(company);
  const [d, setD] = useState(null);
  useEffect(() => {
    if (visible && collectorId) { setD(null); load(collectorId).then(setD).catch(() => setD({ error: true })); }
  }, [visible, collectorId]);

  const dDoors = d && !d.error && d.doors ? delta(d.doors, d.pastDoors) : null;
  const dAmount = d && !d.error && d.amount ? delta(d.amount, d.pastAmount) : null;
  const perHour = d && d.worked > 15 * 60000 ? d.doors / (d.worked / 3600000) : null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      <View style={s.root}>
        <View style={s.top}>
          <Text style={s.kicker}>{new Date().toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          <TouchableOpacity onPress={onClose} style={s.close} accessibilityLabel="Fermer"><Ionicons name="close" size={20} color={COLORS.white} /></TouchableOpacity>
        </View>
        {!d ? <ActivityIndicator color={COLORS.yellow} style={{ marginTop: 80 }} /> : d.error ? (
          <Text style={[s.sub, { marginTop: 40 }]}>Impossible de charger le bilan. Vérifiez la connexion.</Text>
        ) : (
          <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
            <Text style={s.title}>{d.doors || d.count ? `Votre journée${firstName ? `, ${firstName}` : ''}.` : 'Rien d’enregistré aujourd’hui pour l’instant.'}</Text>

            <View style={s.hero}>
              <Text style={s.heroLabel}>{K.money ? 'Encaissé aujourd’hui' : `${K.noun.charAt(0).toUpperCase() + K.noun.slice(1)} aujourd’hui`}</Text>
              <CountUp value={K.money ? d.amount : d.count} format={K.money ? money : undefined} style={s.heroValue} />
              {dAmount != null && K.money && (
                <Text style={s.heroSub}>{dAmount >= 0 ? `${dAmount} % de plus que votre moyenne` : `${-dAmount} % sous votre moyenne`} des 7 derniers jours</Text>
              )}
            </View>

            <View style={s.grid}>
              <Tile label="Portes frappées" value={d.doors} note={dDoors != null ? `${dDoors >= 0 ? '+' : ''}${dDoors} % vs moyenne` : null} />
              <Tile label="Disent oui" value={d.rate == null ? '—' : d.rate} format={(n) => `${Math.round(n)} %`} note={d.doors ? `${d.yes} oui` : null} />
              <Tile label="En service" text={formatDuration(d.worked)} note={d.onBreak > 60000 ? `Pauses ${formatDuration(d.onBreak)}` : null} />
              <Tile label="Portes par heure" text={perHour ? perHour.toFixed(1).replace('.', ',') : '—'} />
            </View>

            {(d.bestHour != null || d.callbacks > 0) && (
              <PopIn style={s.tip} delay={500}>
                {d.bestHour != null && <Text style={s.tipText}>Vos oui sont venus surtout vers {d.bestHour} h. Gardez ce créneau pour vos rues les plus prometteuses demain.</Text>}
                {d.callbacks > 0 && <Text style={[s.tipText, d.bestHour != null && { marginTop: 8 }]}>{d.callbacks} personne{d.callbacks > 1 ? 's' : ''} à revoir : elles apparaîtront en premier dans « Prochaine porte ».</Text>}
              </PopIn>
            )}

            <TouchableOpacity style={s.done} onPress={onClose}><Text style={s.doneText}>Terminer</Text></TouchableOpacity>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

function Tile({ label, value, text, format, note }) {
  return (
    <View style={s.tile}>
      {text != null ? <Text style={s.tileValue}>{text}</Text>
        : typeof value === 'number' ? <CountUp value={value} format={format} style={s.tileValue} />
          : <Text style={s.tileValue}>{value}</Text>}
      <Text style={s.tileLabel}>{label}</Text>
      {note ? <Text style={s.tileNote}>{note}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.ink, paddingHorizontal: 20, paddingTop: 24 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { color: 'rgba(255,255,255,0.55)', fontSize: 14 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  title: { color: COLORS.white, fontSize: 36, fontWeight: '200', letterSpacing: -1, marginTop: 24 },
  sub: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },
  hero: { backgroundColor: COLORS.yellow, borderRadius: 28, padding: 22, marginTop: 22 },
  heroLabel: { color: COLORS.ink, fontSize: 14, opacity: 0.7 },
  heroValue: { color: COLORS.ink, fontSize: 56, fontWeight: '200', letterSpacing: -1.5, marginTop: 4 },
  heroSub: { color: COLORS.ink, fontSize: 13, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  tile: { width: '48.5%', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 22, padding: 16 },
  tileValue: { color: COLORS.white, fontSize: 30, fontWeight: '200' },
  tileLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 2 },
  tileNote: { color: COLORS.yellow, fontSize: 12, marginTop: 6 },
  tip: { backgroundColor: 'rgba(249,213,74,0.12)', borderRadius: 22, padding: 16, marginTop: 10 },
  tipText: { color: COLORS.white, fontSize: 14, lineHeight: 20 },
  done: { height: 56, borderRadius: 28, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  doneText: { fontSize: 16, color: COLORS.ink },
});
