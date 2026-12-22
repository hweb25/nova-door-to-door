import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Linking, Modal,
  Animated, ScrollView, TextInput, FlatList, KeyboardAvoidingView, Platform, Alert, AppState,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import NovaMap from '../components/NovaMap';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';
import {
  OUTCOMES, PAYMENTS, outcomeOf, saveVisit, flushQueue, pendingCount,
  loadHistory, callbackPresets, formatWhen,
} from '../services/visits';
import { startTour, stopTour, isOnTour } from '../services/liveTracking';

const INK = COLORS.ink;
const YELLOW = COLORS.yellow;

const MARKER = {
  todo: { bg: INK, fg: '#FFF', icon: 'ellipse' },
  accepted: { bg: YELLOW, fg: INK, icon: 'heart' },
  refused: { bg: '#D9D5CB', fg: INK, icon: 'close' },
  absent: { bg: '#FFF', fg: INK, icon: 'home-outline' },
  later: { bg: '#FFF', fg: INK, icon: 'time-outline', ring: YELLOW },
};

const FILTERS = [
  { key: 'all', label: 'Tout' },
  { key: 'todo', label: 'À visiter' },
  { key: 'callback', label: 'À rappeler' },
  { key: 'accepted', label: 'Acceptées' },
  { key: 'refused', label: 'Refusées' },
  { key: 'absent', label: 'Absents' },
];

const QUICK_AMOUNTS = [10, 20, 30, 50, 100];

function haversine(a, b) {
  const R = 6371000, toR = (x) => (x * Math.PI) / 180;
  const dLat = toR(b.latitude - a.latitude), dLon = toR(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.latitude)) * Math.cos(toR(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
const fmtDist = (m) => (m == null ? '' : m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`);
const money = (n) => `${Number(n || 0).toLocaleString('fr-CA', { maximumFractionDigits: 2 })} $`;
const coordOf = (m) => {
  const latitude = Number(m.location_lat), longitude = Number(m.location_lng);
  return Number.isFinite(latitude) && Number.isFinite(longitude) && (latitude || longitude) ? { latitude, longitude } : null;
};
const tap = () => Haptics.selectionAsync().catch(() => {});

export default function RouteScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const collectorId = user?.collectorId;

  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [me, setMe] = useState(null);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);
  const [listOpen, setListOpen] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [freeOpen, setFreeOpen] = useState(false);
  const [queued, setQueued] = useState(0);
  const [today, setToday] = useState({ count: 0, amount: 0 });
  const [live, setLive] = useState(false);
  const [liveBusy, setLiveBusy] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;

  const mapRef = useRef(null);
  const watchRef = useRef(null);
  const centered = useRef(false);
  const sheetAnim = useRef(new Animated.Value(0)).current;

  // ---------- Data ----------
  const fetchMissions = useCallback(async () => {
    if (!collectorId) return;
    const { data, error } = await supabase
      .from('donor_addresses')
      .select('id, address, city, postal_code, full_name, phone_number, status, count, notes, callback_at, last_visit_at, location_lat, location_lng, collector_id, assigned_collector_id')
      .or(`collector_id.eq.${collectorId},assigned_collector_id.eq.${collectorId}`)
      .order('id');
    if (error) { setLoadError("Impossible de charger vos adresses. Tirez pour réessayer."); return; }
    setLoadError(null);
    setMissions(data || []);
  }, [collectorId]);

  const fetchToday = useCallback(async () => {
    if (!collectorId) return;
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const { data } = await supabase.from('donations').select('amount, status')
      .eq('collector_id', collectorId).gte('created_at', start.toISOString());
    const ok = (data || []).filter((d) => d.status !== 'failed');
    setToday({ count: ok.length, amount: ok.reduce((s, d) => s + Number(d.amount || 0), 0) });
  }, [collectorId]);

  const sync = useCallback(async () => {
    const left = await flushQueue().catch(() => null);
    setQueued(left ?? (await pendingCount()));
  }, []);

  const refresh = useCallback(async () => {
    await sync();
    await Promise.all([fetchMissions(), fetchToday()]);
  }, [sync, fetchMissions, fetchToday]);

  useEffect(() => {
    (async () => { await refresh(); setLoading(false); })();
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') refresh(); });
    const timer = setInterval(sync, 60000);
    return () => { sub.remove(); clearInterval(timer); };
  }, [refresh, sync]);

  // ---------- Live tour ----------
  useEffect(() => { isOnTour().then(setLive); }, []);
  useEffect(() => {
    if (!live) return;
    const loop = Animated.loop(Animated.timing(pulse, { toValue: 1, duration: 1400, useNativeDriver: true }));
    loop.start();
    return () => { loop.stop(); pulse.setValue(0); };
  }, [live]);

  const toggleLive = async () => {
    if (!collectorId || liveBusy) return;
    tap();
    if (live) {
      Alert.alert('Terminer la tournée ?', 'Votre position ne sera plus partagée avec le bureau.', [
        { text: 'Continuer', style: 'cancel' },
        { text: 'Terminer', style: 'destructive', onPress: async () => { setLiveBusy(true); await stopTour(collectorId); setLive(false); setLiveBusy(false); } },
      ]);
      return;
    }
    setLiveBusy(true);
    const res = await startTour(collectorId).catch((e) => ({ ok: false, reason: e?.message }));
    setLiveBusy(false);
    if (res.ok) { setLive(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
    else Alert.alert('Suivi non démarré', res.reason || 'Réessayez.', [{ text: 'OK' }, { text: 'Réglages', onPress: () => Linking.openSettings() }]);
  };

  // ---------- Location ----------
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted' || cancelled) return;
      watchRef.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 4000, distanceInterval: 5 },
        ({ coords }) => {
          setMe({ latitude: coords.latitude, longitude: coords.longitude });
        },
      );
    })();
    return () => { cancelled = true; watchRef.current?.remove(); };
  }, [collectorId]);

  // ---------- Derived ----------
  const enriched = useMemo(() => missions.map((m) => {
    const c = coordOf(m);
    return { ...m, kind: outcomeOf(m.status), coord: c, dist: me && c ? haversine(me, c) : null };
  }), [missions, me]);

  const isCallback = (m) => (m.kind === 'later' || m.kind === 'absent') && m.callback_at;
  const callbackDue = (m) => isCallback(m) && new Date(m.callback_at) <= new Date(Date.now() + 2 * 3600e3);

  const counts = useMemo(() => {
    const c = { all: enriched.length, todo: 0, callback: 0, accepted: 0, refused: 0, absent: 0, later: 0 };
    enriched.forEach((m) => { c[m.kind]++; if (isCallback(m)) c.callback++; });
    return c;
  }, [enriched]);

  const shown = useMemo(() => enriched
    .filter((m) => filter === 'all' || (filter === 'callback' ? isCallback(m) : m.kind === filter))
    .sort((a, b) => (a.dist ?? 1e12) - (b.dist ?? 1e12)), [enriched, filter]);

  // Next door: due callbacks first, then the nearest address not yet visited.
  const nextDoor = useMemo(() => {
    const byDist = (a, b) => (a.dist ?? 1e12) - (b.dist ?? 1e12);
    return enriched.filter(callbackDue).sort(byDist)[0] || enriched.filter((m) => m.kind === 'todo').sort(byDist)[0] || null;
  }, [enriched]);

  const mapMarkers = useMemo(() => shown.filter((m) => m.coord).map((m) => ({
    id: m.id, latitude: m.coord.latitude, longitude: m.coord.longitude, kind: m.kind,
    due: callbackDue(m), active: selected?.id === m.id,
  })), [shown, selected]);

  const done = counts.accepted + counts.refused + counts.absent + counts.later;
  const progress = counts.all ? done / counts.all : 0;

  // ---------- Map helpers ----------
  const fitAll = useCallback(() => {
    const pts = enriched.map((m) => m.coord).filter(Boolean);
    if (me) pts.push(me);
    if (pts.length && mapRef.current) {
      mapRef.current.fit(pts);
    }
  }, [enriched, me]);

  useEffect(() => {
    if (!centered.current && enriched.some((m) => m.coord)) { centered.current = true; setTimeout(fitAll, 400); }
  }, [enriched, fitAll]);

  const openSheet = async (m) => {
    tap();
    setSelected(m);
    setHistory([]);
    Animated.spring(sheetAnim, { toValue: 1, useNativeDriver: true, damping: 18 }).start();
    if (m.coord) mapRef.current?.flyTo(m.coord, 17, -140);
    setHistory(await loadHistory(m.id));
  };
  const closeSheet = () => Animated.timing(sheetAnim, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setSelected(null));

  const directions = (m) => {
    const c = m.coord;
    const q = c ? `${c.latitude},${c.longitude}` : encodeURIComponent(`${m.address} ${m.city || ''}`);
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${q}&travelmode=walking`);
  };

  const afterSave = async (res) => {
    setQueued(await pendingCount());
    if (!res.queued) await Promise.all([fetchMissions(), fetchToday()]);
  };

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator color={INK} />
        <Text style={s.muted}>Chargement de votre tournée…</Text>
      </View>
    );
  }

  const sel = selected && enriched.find((m) => m.id === selected.id) || selected;

  return (
    <View style={s.container}>
      <NovaMap
        ref={mapRef}
        me={me}
        markers={mapMarkers}
        onMarkerPress={(id) => { const m = enriched.find((x) => x.id === id); if (m) openSheet(m); }}
      />

      {/* Header card */}
      <View style={[s.header, { top: insets.top + 8 }]}>
        <View style={s.headerTop}>
          <View>
            <Text style={s.headerTitle}>Ma tournée</Text>
            <Text style={s.headerSub}>{done} sur {counts.all} portes · {money(today.amount)} aujourd'hui</Text>
            {queued > 0 && (
              <TouchableOpacity onPress={sync} style={s.queueBadge} accessibilityLabel="Envoyer les visites en attente">
                <Ionicons name="cloud-upload-outline" size={13} color={INK} />
                <Text style={s.queueText}>{queued} visite{queued > 1 ? 's' : ''} en attente d’envoi</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity style={[s.livePill, live && s.livePillOn]} onPress={toggleLive} disabled={liveBusy}
            accessibilityLabel={live ? 'Terminer la tournée' : 'Démarrer la tournée'}>
            {liveBusy ? <ActivityIndicator size="small" color={live ? '#FFF' : INK} /> : (
              <>
                <View style={s.liveDotWrap}>
                  {live && <Animated.View style={[s.liveHalo, { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }), transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }] }]} />}
                  <View style={[s.liveDot, { backgroundColor: live ? '#4ADE80' : INK }]} />
                </View>
                <Text style={[s.liveText, live && { color: '#FFF' }]}>{live ? 'En direct' : 'Démarrer'}</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
        <View style={s.segBar}>
          <View style={[s.seg, { flex: counts.accepted || 0.0001, backgroundColor: YELLOW }]} />
          <View style={[s.seg, { flex: counts.refused || 0.0001, backgroundColor: '#D9D5CB' }]} />
          <View style={[s.seg, { flex: (counts.absent + counts.later) || 0.0001, backgroundColor: 'rgba(38,38,38,0.25)' }]} />
          <View style={[s.seg, { flex: counts.todo || 0.0001, backgroundColor: INK }]} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingTop: 12 }}>
          {FILTERS.map((f) => {
            const on = filter === f.key;
            return (
              <TouchableOpacity key={f.key} onPress={() => { tap(); setFilter(f.key); }} style={[s.chip, on && s.chipOn]}>
                <Text style={[s.chipText, on && s.chipTextOn]}>{f.label}</Text>
                <Text style={[s.chipCount, on && { color: YELLOW }]}>{counts[f.key]}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loadError && (
        <TouchableOpacity style={[s.errorBar, { top: insets.top + 168 }]} onPress={refresh}>
          <Ionicons name="alert-circle-outline" size={16} color="#FFF" />
          <Text style={s.errorText}>{loadError}</Text>
        </TouchableOpacity>
      )}

      {/* Map controls */}
      <View style={s.controls}>
        <RoundBtn icon="locate" label="Ma position" onPress={() => me && mapRef.current?.flyTo(me, 16, 0)} />
        <RoundBtn icon="scan-outline" label="Voir toutes les adresses" onPress={fitAll} />
        <RoundBtn icon="list" label="Liste des adresses" onPress={() => setListOpen(true)} />
      </View>

      {/* Bottom actions */}
      {!sel && (
        <View style={[s.bottom, { bottom: 100 }]}>
          {nextDoor ? (
            <TouchableOpacity style={s.nextBtn} activeOpacity={0.9} onPress={() => openSheet(nextDoor)}>
              <View style={{ flex: 1 }}>
                <Text style={s.nextLabel}>{callbackDue(nextDoor) ? 'Rappel prévu' : 'Prochaine porte'}{nextDoor.dist != null ? ` · ${fmtDist(nextDoor.dist)}` : ''}</Text>
                <Text style={s.nextAddr} numberOfLines={1}>{nextDoor.address}</Text>
              </View>
              <View style={s.nextArrow}><Ionicons name="arrow-forward" size={20} color={INK} style={{ transform: [{ rotate: '-45deg' }] }} /></View>
            </TouchableOpacity>
          ) : (
            <View style={[s.nextBtn, { backgroundColor: '#FFF' }]}>
              <View style={{ flex: 1 }}>
                <Text style={[s.nextLabel, { color: COLORS.textMuted }]}>Tournée terminée</Text>
                <Text style={[s.nextAddr, { color: INK }]}>{counts.all ? 'Toutes les portes sont faites. Bravo !' : 'Aucune adresse ne vous est assignée.'}</Text>
              </View>
            </View>
          )}
          <TouchableOpacity style={s.fab} onPress={() => { tap(); setFreeOpen(true); }} accessibilityLabel="Don hors adresse">
            <Ionicons name="add" size={28} color={INK} />
          </TouchableOpacity>
        </View>
      )}

      {/* Address sheet */}
      {sel && (
        <Animated.View style={[s.sheet, { paddingBottom: 110, transform: [{ translateY: sheetAnim.interpolate({ inputRange: [0, 1], outputRange: [500, 0] }) }] }]}>
          <View style={s.handle} />
          <View style={s.sheetHead}>
            <View style={{ flex: 1 }}>
              <Text style={s.sheetAddr}>{sel.address}</Text>
              <Text style={s.muted}>{[sel.city, sel.postal_code].filter(Boolean).join(' · ')}</Text>
            </View>
            <TouchableOpacity onPress={closeSheet} style={s.closeBtn} accessibilityLabel="Fermer"><Ionicons name="close" size={18} color={INK} /></TouchableOpacity>
          </View>

          <View style={s.metaRow}>
            <StatusPill kind={sel.kind} />
            {sel.dist != null && <Meta icon="walk-outline" text={fmtDist(sel.dist)} />}
            {sel.count > 0 && <Meta icon="repeat" text={`${sel.count} passage${sel.count > 1 ? 's' : ''}`} />}
          </View>

          {sel.callback_at && (sel.kind === 'later' || sel.kind === 'absent') && (
            <View style={s.callbackBox}>
              <Ionicons name="alarm-outline" size={16} color={INK} />
              <Text style={s.callbackText}>Rappel : {formatWhen(sel.callback_at)}</Text>
            </View>
          )}

          {(sel.full_name || sel.notes) && (
            <View style={s.infoBox}>
              {sel.full_name ? <Text style={s.infoName}>{sel.full_name}</Text> : null}
              {sel.notes ? <Text style={s.muted}>{sel.notes}</Text> : null}
            </View>
          )}

          {history.length > 0 && (
            <View style={{ marginTop: 12 }}>
              <Text style={s.sectionLabel}>Derniers passages</Text>
              {history.slice(0, 3).map((h) => (
                <View key={h.id} style={s.histRow}>
                  <View style={[s.histDot, { backgroundColor: MARKER[h.outcome]?.bg || INK, borderColor: 'rgba(38,38,38,0.25)' }]} />
                  <Text style={s.histText} numberOfLines={1}>
                    {OUTCOMES[h.outcome]?.label}{h.amount ? ` · ${money(h.amount)}` : ''}{h.notes ? ` · ${h.notes}` : ''}
                  </Text>
                  <Text style={s.histDate}>{new Date(h.created_at).toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={s.sheetActions}>
            <TouchableOpacity style={s.ghostBtn} onPress={() => directions(sel)}>
              <Ionicons name="navigate-outline" size={18} color={INK} />
              <Text style={s.ghostText}>Itinéraire</Text>
            </TouchableOpacity>
            {sel.phone_number ? (
              <TouchableOpacity style={s.ghostBtn} onPress={() => Linking.openURL(`tel:${sel.phone_number}`)}>
                <Ionicons name="call-outline" size={18} color={INK} />
                <Text style={s.ghostText}>Appeler</Text>
              </TouchableOpacity>
            ) : null}
          </View>
          <TouchableOpacity style={s.primaryBtn} activeOpacity={0.9} onPress={() => { tap(); setVisitOpen(true); }}>
            <Text style={s.primaryText}>Enregistrer la visite</Text>
            <View style={s.primaryDot}><Ionicons name="arrow-forward" size={18} color={INK} style={{ transform: [{ rotate: '-45deg' }] }} /></View>
          </TouchableOpacity>
        </Animated.View>
      )}

      <VisitModal
        visible={visitOpen}
        address={sel}
        collectorId={collectorId}
        me={me}
        onClose={() => setVisitOpen(false)}
        onSaved={async (res) => { await afterSave(res); }}
        onNext={() => { setVisitOpen(false); closeSheet(); }}
      />
      <VisitModal
        visible={freeOpen}
        address={null}
        collectorId={collectorId}
        me={me}
        onClose={() => setFreeOpen(false)}
        onSaved={afterSave}
        onNext={() => setFreeOpen(false)}
      />

      {/* List view */}
      <Modal visible={listOpen} animationType="slide" onRequestClose={() => setListOpen(false)}>
        <SafeAreaView style={s.listWrap}>
          <View style={s.listHead}>
            <Text style={s.listTitle}>Adresses</Text>
            <TouchableOpacity onPress={() => setListOpen(false)} style={s.closeBtn} accessibilityLabel="Fermer la liste"><Ionicons name="close" size={18} color={INK} /></TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 20, paddingBottom: 12 }} style={{ flexGrow: 0 }}>
            {FILTERS.map((f) => {
              const on = filter === f.key;
              return (
                <TouchableOpacity key={f.key} onPress={() => setFilter(f.key)} style={[s.chip, on && s.chipOn]}>
                  <Text style={[s.chipText, on && s.chipTextOn]}>{f.label}</Text>
                  <Text style={[s.chipCount, on && { color: YELLOW }]}>{counts[f.key]}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <FlatList
            data={shown}
            keyExtractor={(m) => String(m.id)}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
            ListEmptyComponent={<Text style={[s.muted, { textAlign: 'center', marginTop: 40 }]}>Aucune adresse dans ce filtre.</Text>}
            renderItem={({ item }) => (
              <TouchableOpacity style={s.listRow} onPress={() => { setListOpen(false); openSheet(item); }}>
                <View style={[s.listDot, { backgroundColor: MARKER[item.kind].bg }]}>
                  <Ionicons name={MARKER[item.kind].icon} size={item.kind === 'todo' ? 7 : 12} color={MARKER[item.kind].fg} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.listAddr} numberOfLines={1}>{item.address}</Text>
                  <Text style={s.muted} numberOfLines={1}>
                    {item.city || ''}{isCallback(item) ? ` · rappel ${formatWhen(item.callback_at)}` : ''}
                  </Text>
                </View>
                <Text style={s.listDist}>{fmtDist(item.dist)}</Text>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

// ---------------- Visit modal ----------------
function VisitModal({ visible, address, collectorId, me, onClose, onSaved, onNext }) {
  const free = !address;
  const [outcome, setOutcome] = useState(free ? 'accepted' : null);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('cash');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [callback, setCallback] = useState(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const presets = useMemo(callbackPresets, [visible]);

  useEffect(() => {
    if (visible) {
      setOutcome(free ? 'accepted' : null); setAmount(''); setMethod('cash'); setName(address?.full_name || '');
      setPhone(''); setEmail(''); setNotes(''); setCallback(null); setSaving(false); setResult(null);
    }
  }, [visible]);

  const value = parseFloat(String(amount).replace(',', '.'));
  const needsAmount = outcome === 'accepted';
  const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSave = !!outcome && !saving && (!needsAmount || value > 0) && emailOk && (!free || name.trim());

  const save = async () => {
    if (!collectorId) { Alert.alert('Profil incomplet', "Votre compte n'est lié à aucun agent. Contactez votre bureau."); return; }
    setSaving(true);
    try {
      const res = await saveVisit({
        addressId: address?.id ?? null,
        visitCount: address?.count || 0,
        collectorId,
        outcome,
        notes: notes.trim(),
        callbackAt: (outcome === 'absent' || outcome === 'later') ? callback?.toISOString() ?? null : null,
        lat: me?.latitude, lng: me?.longitude,
        donation: needsAmount ? {
          amount: Math.round(value * 100) / 100, method,
          donorName: name.trim(), donorPhone: phone.trim(), donorEmail: email.trim(),
        } : null,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setResult(res);
      await onSaved(res);
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      Alert.alert("Visite non enregistrée", e?.message || 'Réessayez dans un instant.');
    } finally {
      setSaving(false);
    }
  };

  const pay = PAYMENTS.find((p) => p.key === method);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.modalBg}>
        <View style={s.modal}>
          <View style={s.handle} />
          {result ? (
            <View style={{ alignItems: 'center', paddingVertical: 24 }}>
              <View style={s.successCircle}><Ionicons name="checkmark" size={40} color={INK} /></View>
              <Text style={s.successTitle}>
                {needsAmount ? `${money(value)} enregistré` : 'Visite enregistrée'}
              </Text>
              <Text style={[s.muted, { textAlign: 'center', marginTop: 6, maxWidth: 280 }]}>
                {result.queued
                  ? "Pas de réseau : la visite est gardée sur le téléphone et partira automatiquement."
                  : needsAmount && pay?.status === 'pending'
                    ? 'Le virement apparaîtra comme « en attente » jusqu’à sa réception par le bureau.'
                    : callback ? `Rappel prévu ${formatWhen(callback.toISOString())}.` : 'Merci, c’est noté.'}
              </Text>
              <TouchableOpacity style={[s.primaryBtn, { alignSelf: 'stretch', marginTop: 24 }]} onPress={onNext}>
                <Text style={s.primaryText}>{free ? 'Terminer' : 'Porte suivante'}</Text>
                <View style={s.primaryDot}><Ionicons name="arrow-forward" size={18} color={INK} style={{ transform: [{ rotate: '-45deg' }] }} /></View>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={s.modalHead}>
                <View style={{ flex: 1 }}>
                  <Text style={s.modalTitle}>{free ? 'Don hors adresse' : 'Résultat de la visite'}</Text>
                  {!free && <Text style={s.muted} numberOfLines={1}>{address?.address}</Text>}
                </View>
                <TouchableOpacity onPress={onClose} style={s.closeBtn} accessibilityLabel="Annuler"><Ionicons name="close" size={18} color={INK} /></TouchableOpacity>
              </View>

              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
                {!free && (
                  <View style={s.outcomeGrid}>
                    {Object.entries(OUTCOMES).map(([k, o]) => {
                      const on = outcome === k;
                      return (
                        <TouchableOpacity key={k} style={[s.outcome, on && (k === 'accepted' ? s.outcomeYes : s.outcomeOn)]} onPress={() => { tap(); setOutcome(k); }}>
                          <View style={[s.outcomeIcon, on && { backgroundColor: k === 'accepted' ? INK : YELLOW }]}>
                            <Ionicons name={o.icon} size={18} color={on ? (k === 'accepted' ? YELLOW : INK) : INK} />
                          </View>
                          <Text style={[s.outcomeLabel, on && k !== 'accepted' && { color: '#FFF' }]}>{o.label}</Text>
                          <Text style={[s.outcomeHint, on && k !== 'accepted' && { color: 'rgba(255,255,255,0.6)' }]}>{o.hint}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}

                {needsAmount && (
                  <>
                    <View style={s.amountRow}>
                      <TextInput
                        style={s.amountInput}
                        value={amount}
                        onChangeText={(t) => setAmount(t.replace(/[^0-9.,]/g, ''))}
                        placeholder="0"
                        placeholderTextColor="#C9C5B9"
                        keyboardType="decimal-pad"
                        accessibilityLabel="Montant du don"
                      />
                      <Text style={s.amountCur}>$</Text>
                    </View>
                    <View style={s.quickRow}>
                      {QUICK_AMOUNTS.map((a) => {
                        const on = String(a) === amount;
                        return (
                          <TouchableOpacity key={a} style={[s.quick, on && s.quickOn]} onPress={() => { tap(); setAmount(String(a)); }}>
                            <Text style={[s.quickText, on && { color: YELLOW }]}>{a}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <Text style={s.sectionLabel}>Paiement</Text>
                    <View style={s.payGrid}>
                      {PAYMENTS.map((p) => {
                        const on = method === p.key;
                        return (
                          <TouchableOpacity key={p.key} style={[s.pay, on && s.payOn]} onPress={() => { tap(); setMethod(p.key); }}>
                            <Ionicons name={p.icon} size={18} color={on ? YELLOW : INK} />
                            <Text style={[s.payText, on && { color: '#FFF' }]}>{p.label}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    {method === 'card' && <Text style={s.note}>Encaissez d’abord sur le terminal du bureau, puis confirmez ici.</Text>}
                    {method === 'transfer' && <Text style={s.note}>Le don restera « en attente » jusqu’à réception du virement.</Text>}

                    <Text style={s.sectionLabel}>Donateur</Text>
                    <Field value={name} onChangeText={setName} placeholder={free ? 'Nom du donateur (obligatoire)' : 'Nom du donateur'} autoCapitalize="words" />
                    <Field value={phone} onChangeText={setPhone} placeholder="Téléphone (pour le reçu)" keyboardType="phone-pad" />
                    <Field value={email} onChangeText={setEmail} placeholder="Email (pour le reçu)" keyboardType="email-address" autoCapitalize="none" invalid={!emailOk} />
                  </>
                )}

                {(outcome === 'absent' || outcome === 'later') && (
                  <>
                    <Text style={s.sectionLabel}>Repasser</Text>
                    <View style={s.quickRow}>
                      {presets.map((p) => {
                        const on = callback && callback.getTime() === p.date.getTime();
                        return (
                          <TouchableOpacity key={p.key} style={[s.cbChip, on && s.quickOn]} onPress={() => { tap(); setCallback(on ? null : p.date); }}>
                            <Text style={[s.cbText, on && { color: YELLOW }]}>{p.label}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </>
                )}

                {outcome && (
                  <>
                    <Text style={s.sectionLabel}>Note</Text>
                    <Field
                      value={notes}
                      onChangeText={setNotes}
                      placeholder={outcome === 'refused' ? 'Raison (déjà donateur, pas intéressé…)' : 'Ex. : chien, sonner deux fois, 2e étage'}
                      multiline
                    />
                  </>
                )}
              </ScrollView>

              <TouchableOpacity style={[s.primaryBtn, !canSave && { opacity: 0.45 }]} disabled={!canSave} onPress={save}>
                <Text style={s.primaryText}>
                  {saving ? 'Enregistrement…' : needsAmount && value > 0 ? `Confirmer ${money(value)}` : 'Enregistrer'}
                </Text>
                <View style={s.primaryDot}>
                  {saving ? <ActivityIndicator color={INK} size="small" /> : <Ionicons name="checkmark" size={18} color={INK} />}
                </View>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ---------------- Small pieces ----------------
const RoundBtn = ({ icon, onPress, label }) => (
  <TouchableOpacity style={s.roundBtn} onPress={onPress} accessibilityLabel={label}>
    <Ionicons name={icon} size={20} color={INK} />
  </TouchableOpacity>
);
const Meta = ({ icon, text }) => (
  <View style={s.meta}><Ionicons name={icon} size={14} color={COLORS.textMuted} /><Text style={s.metaText}>{text}</Text></View>
);
const StatusPill = ({ kind }) => {
  const label = kind === 'todo' ? 'À visiter' : OUTCOMES[kind].label;
  const dark = kind === 'todo';
  return (
    <View style={[s.statusPill, { backgroundColor: dark ? INK : kind === 'accepted' ? YELLOW : '#FFF' }]}>
      <Text style={[s.statusText, { color: dark ? '#FFF' : INK }]}>{label}</Text>
    </View>
  );
};
const Field = ({ invalid, multiline, ...p }) => (
  <TextInput
    {...p}
    multiline={multiline}
    placeholderTextColor={COLORS.textFaint}
    style={[s.field, multiline && { height: 84, borderRadius: 22, paddingTop: 14, textAlignVertical: 'top' }, invalid && { borderColor: COLORS.danger }]}
  />
);

const shadow = { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 6 };

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: COLORS.bg },
  muted: { color: COLORS.textMuted, fontSize: 13 },

  marker: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center', ...shadow },
  markerActive: { width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: YELLOW },

  header: { position: 'absolute', left: 12, right: 12, backgroundColor: 'rgba(255,255,255,0.96)', borderRadius: 28, padding: 16, ...shadow },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: 22, fontWeight: '300', color: INK, letterSpacing: -0.4 },
  headerSub: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  donutWrap: { height: 36, minWidth: 56, paddingHorizontal: 12, borderRadius: 18, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },
  donutText: { fontSize: 14, color: INK, fontWeight: '500' },
  queueBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', height: 26, paddingHorizontal: 10, borderRadius: 13, backgroundColor: COLORS.butter, marginTop: 6 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: YELLOW, minWidth: 104, justifyContent: 'center' },
  livePillOn: { backgroundColor: INK },
  liveDotWrap: { width: 10, height: 10, alignItems: 'center', justifyContent: 'center' },
  liveDot: { width: 10, height: 10, borderRadius: 5 },
  liveHalo: { position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: '#4ADE80' },
  liveText: { fontSize: 14, color: INK, fontWeight: '500' },
  queueText: { fontSize: 12, color: INK },
  segBar: { flexDirection: 'row', gap: 3, height: 8, marginTop: 12 },
  seg: { borderRadius: 4 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 14, borderRadius: 17, borderWidth: 1, borderColor: COLORS.line, backgroundColor: '#FFF' },
  chipOn: { backgroundColor: INK, borderColor: INK },
  chipText: { fontSize: 13, color: INK },
  chipTextOn: { color: '#FFF' },
  chipCount: { fontSize: 12, color: COLORS.textMuted },

  errorBar: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: COLORS.danger, borderRadius: 16, padding: 12 },
  errorText: { color: '#FFF', fontSize: 13, flex: 1 },

  controls: { position: 'absolute', right: 12, top: '42%', gap: 10 },
  roundBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', ...shadow },

  bottom: { position: 'absolute', left: 12, right: 12, flexDirection: 'row', gap: 10, alignItems: 'center' },
  nextBtn: { flex: 1, height: 64, borderRadius: 32, backgroundColor: INK, flexDirection: 'row', alignItems: 'center', paddingLeft: 22, paddingRight: 8, ...shadow },
  nextLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },
  nextAddr: { color: '#FFF', fontSize: 15, marginTop: 2 },
  nextArrow: { width: 48, height: 48, borderRadius: 24, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },
  fab: { width: 64, height: 64, borderRadius: 32, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center', ...shadow },

  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#FFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 20, paddingTop: 10, ...shadow },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#E3DFD3', marginBottom: 12 },
  sheetHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  sheetAddr: { fontSize: 22, fontWeight: '300', color: INK, letterSpacing: -0.3 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, flexWrap: 'wrap' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: COLORS.textMuted },
  statusPill: { height: 28, paddingHorizontal: 12, borderRadius: 14, justifyContent: 'center', borderWidth: 1, borderColor: COLORS.line },
  statusText: { fontSize: 12 },
  callbackBox: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 12, backgroundColor: COLORS.butter, borderRadius: 16, padding: 12 },
  callbackText: { fontSize: 14, color: INK },
  infoBox: { marginTop: 12, backgroundColor: COLORS.bgSurface, borderRadius: 16, padding: 12, gap: 2 },
  infoName: { fontSize: 14, color: INK },
  sectionLabel: { fontSize: 13, color: COLORS.textMuted, marginTop: 18, marginBottom: 8, marginLeft: 4 },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderStyle: 'dashed', borderBottomColor: COLORS.line },
  histDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1 },
  histText: { flex: 1, fontSize: 13, color: INK },
  histDate: { fontSize: 12, color: COLORS.textMuted },
  sheetActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  ghostBtn: { flex: 1, height: 48, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(38,38,38,0.3)', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontSize: 15, color: INK },
  primaryBtn: { marginTop: 10, height: 56, borderRadius: 28, backgroundColor: INK, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 24, paddingRight: 6 },
  primaryText: { color: '#FFF', fontSize: 16, fontWeight: '500' },
  primaryDot: { width: 44, height: 44, borderRadius: 22, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },

  modalBg: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(38,38,38,0.45)' },
  modal: { backgroundColor: '#FFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 28, maxHeight: '92%' },
  modalHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 8 },
  modalTitle: { fontSize: 22, fontWeight: '300', color: INK },
  outcomeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  outcome: { width: '48%', flexGrow: 1, borderRadius: 24, padding: 14, backgroundColor: COLORS.bgSurface, borderWidth: 1, borderColor: COLORS.line },
  outcomeYes: { backgroundColor: YELLOW, borderColor: YELLOW },
  outcomeOn: { backgroundColor: INK, borderColor: INK },
  outcomeIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  outcomeLabel: { fontSize: 16, color: INK },
  outcomeHint: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  amountRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', marginTop: 18 },
  amountInput: { fontSize: 64, fontWeight: '200', color: INK, minWidth: 80, textAlign: 'center', padding: 0, letterSpacing: -2 },
  amountCur: { fontSize: 28, fontWeight: '200', color: COLORS.textMuted, marginBottom: 12, marginLeft: 4 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 8 },
  quick: { minWidth: 56, height: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: COLORS.line, alignItems: 'center', justifyContent: 'center' },
  quickOn: { backgroundColor: INK, borderColor: INK },
  quickText: { fontSize: 15, color: INK },
  payGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pay: { width: '48%', flexGrow: 1, height: 48, borderRadius: 24, borderWidth: 1, borderColor: COLORS.line, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 },
  payOn: { backgroundColor: INK, borderColor: INK },
  payText: { fontSize: 14, color: INK },
  note: { fontSize: 12, color: COLORS.textMuted, marginTop: 8, marginLeft: 4 },
  cbChip: { height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: COLORS.line, justifyContent: 'center' },
  cbText: { fontSize: 14, color: INK },
  field: { height: 50, borderRadius: 25, borderWidth: 1, borderColor: COLORS.line, backgroundColor: COLORS.bgSurface, paddingHorizontal: 18, fontSize: 15, color: INK, marginBottom: 8 },
  successCircle: { width: 88, height: 88, borderRadius: 44, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontSize: 28, fontWeight: '200', color: INK, marginTop: 18, letterSpacing: -0.5 },

  listWrap: { flex: 1, backgroundColor: COLORS.bg },
  listHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 12 },
  listTitle: { fontSize: 32, fontWeight: '200', color: INK, letterSpacing: -0.8 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFF', borderRadius: 20, padding: 14, marginBottom: 8 },
  listDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.line },
  listAddr: { fontSize: 15, color: INK },
  listDist: { fontSize: 13, color: COLORS.textMuted },
});
