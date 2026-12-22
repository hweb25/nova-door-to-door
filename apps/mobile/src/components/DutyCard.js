// Time on duty today, with a pause the agent controls (lunch, break...).
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, LayoutAnimation, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../theme';
import { useWorkClock, pauseWork, resumeWork, ensureStarted, BREAK_REASONS, reasonLabel, formatDuration } from '../services/workTime';

export default function DutyCard({ collectorId, onSummary }) {
  const w = useWorkClock(collectorId);
  const [choosing, setChoosing] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setBusy(true);
    try { await fn(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); }
    catch (e) { Alert.alert('Action impossible', 'Vérifiez la connexion et réessayez.'); }
    finally { setBusy(false); w.reload(); }
  };
  const anim = () => LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

  if (w.status === 'break') {
    return (
      <View style={[s.card, { backgroundColor: COLORS.butter }]}>
        <View style={s.row}>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>{reasonLabel(w.reason)} en cours</Text>
            <Text style={s.value}>{formatDuration(Date.now() - w.since)}</Text>
            <Text style={s.sub}>Le compteur et le partage de position sont en pause.</Text>
          </View>
          <TouchableOpacity style={s.dark} disabled={busy} onPress={() => { anim(); run(() => resumeWork(collectorId)); }} accessibilityLabel="Reprendre le service">
            {busy ? <ActivityIndicator color={COLORS.white} size="small" /> : <><Ionicons name="play" size={16} color={COLORS.yellow} /><Text style={s.darkText}>Reprendre</Text></>}
          </TouchableOpacity>
        </View>
        <Text style={s.foot}>En service aujourd'hui {formatDuration(w.worked)}</Text>
      </View>
    );
  }

  return (
    <View style={s.card}>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.label}>{w.status === 'working' ? 'En service aujourd’hui' : 'Hors service'}</Text>
          <Text style={s.value}>{formatDuration(w.worked)}</Text>
          {w.onBreak > 60000 && <Text style={s.sub}>Pauses : {formatDuration(w.onBreak)}</Text>}
          {onSummary && <TouchableOpacity onPress={onSummary} hitSlop={8}><Text style={s.link}>Bilan du jour</Text></TouchableOpacity>}
        </View>
        {w.status === 'working' ? (
          <TouchableOpacity style={[s.outline, choosing && s.outlineOn]} disabled={busy} onPress={() => { anim(); setChoosing(!choosing); }} accessibilityLabel="Faire une pause">
            <Ionicons name={choosing ? 'close' : 'pause'} size={16} color={COLORS.ink} />
            <Text style={s.outlineText}>{choosing ? 'Annuler' : 'Pause'}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={s.dark} disabled={busy} onPress={() => run(() => ensureStarted(collectorId))} accessibilityLabel="Commencer le service">
            {busy ? <ActivityIndicator color={COLORS.white} size="small" /> : <><Ionicons name="play" size={16} color={COLORS.yellow} /><Text style={s.darkText}>Commencer</Text></>}
          </TouchableOpacity>
        )}
      </View>
      {choosing && (
        <View style={s.reasons}>
          {BREAK_REASONS.map((r) => (
            <TouchableOpacity key={r.key} style={s.reason} disabled={busy} onPress={() => { anim(); setChoosing(false); run(() => pauseWork(collectorId, r.key)); }}>
              <Ionicons name={r.icon} size={18} color={COLORS.ink} />
              <Text style={s.reasonText}>{r.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 24, padding: 18, marginTop: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { fontSize: 13, color: COLORS.textMuted },
  value: { fontSize: 34, fontWeight: '200', color: COLORS.ink, letterSpacing: -1, marginTop: 2 },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  link: { fontSize: 13, color: COLORS.ink, textDecorationLine: 'underline', marginTop: 6 },
  foot: { fontSize: 12, color: COLORS.ink, opacity: 0.6, marginTop: 10 },
  outline: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 16, borderRadius: 21, borderWidth: 1, borderColor: 'rgba(38,38,38,0.3)' },
  outlineOn: { backgroundColor: COLORS.white },
  outlineText: { fontSize: 14, color: COLORS.ink },
  dark: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 16, borderRadius: 21, backgroundColor: COLORS.ink, minWidth: 120, justifyContent: 'center' },
  darkText: { fontSize: 14, color: COLORS.white },
  reasons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  reason: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: COLORS.white, flexGrow: 1, justifyContent: 'center' },
  reasonText: { fontSize: 14, color: COLORS.ink },
});
