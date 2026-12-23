// Takes a card payment for a visit, three ways:
//  tap  – Tap to Pay: the customer taps their card or phone on the back of the agent's phone
//  card – the card number is typed on Stripe's secure page, inside the app
//  link – a QR code / SMS link: the customer pays on their own phone (Apple Pay, Google Pay, card)
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Modal, TouchableOpacity, ActivityIndicator, StyleSheet, Platform, Linking, Share, Animated, Easing, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import * as WebBrowser from 'expo-web-browser';
import QRCode from 'react-native-qrcode-svg';
import { useStripeTerminal } from '@stripe/stripe-terminal-react-native';
import { COLORS } from '../theme';
import { payConfig, createTapIntent, createCheckout, paymentStatus, cancelPayment, explain, codeOf } from '../services/stripePay';

const INK = COLORS.ink;
const YELLOW = COLORS.yellow;
const money = (n) => `${Number(n || 0).toLocaleString('fr-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TITLES = {
  tap: 'Tap to Pay',
  card: 'Saisie de la carte',
  link: 'QR code ou lien',
};

export default function CardPayment({ visible, channel, amount, details, onPaid, onClose }) {
  const [stage, setStage] = useState('idle'); // idle | working | qr | done | error
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [errCode, setErrCode] = useState('');
  const [link, setLink] = useState(null);
  const [testMode, setTestMode] = useState(false);
  const [phase, setPhase] = useState(0); // tap: 0 preparing, 1 waiting for the card, 2 authorising
  const [merchant, setMerchant] = useState('');
  const [currency, setCurrency] = useState('');
  const [paidInfo, setPaidInfo] = useState(null);
  const activeId = useRef(null);
  const alive = useRef(false);
  const readersWaiter = useRef(null);

  const {
    initialize, isInitialized, discoverReaders, cancelDiscovering, connectReader, connectedReader,
    retrievePaymentIntent, collectPaymentMethod, confirmPaymentIntent, cancelCollectPaymentMethod,
  } = useStripeTerminal({
    onUpdateDiscoveredReaders: (readers) => {
      if (readers?.length && readersWaiter.current) { readersWaiter.current(readers); readersWaiter.current = null; }
    },
  });

  const finish = useCallback(async (id, extra = {}) => {
    // The server reads the payment back from Stripe: what the app records is what Stripe holds.
    let st = null;
    for (let i = 0; i < 6; i++) {
      st = await paymentStatus(id).catch(() => null);
      if (st?.paid) break;
      await sleep(1200);
    }
    if (!alive.current) return;
    if (!st?.paid) {
      setStage('error');
      setError(st?.declineMessage || 'Le paiement n’a pas été confirmé par Stripe. Rien n’a été enregistré.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setPaidInfo(st);
    setStage('done');
    setTimeout(() => alive.current && onPaid({ ...st, channel, ...extra }), 1600);
  }, [channel, onPaid]);

  // ---- Tap to Pay ------------------------------------------------------------------------------
  const ensureReader = useCallback(async (cfg, simulated) => {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status !== 'granted') throw new Error('location permission');
    if (!(await Location.hasServicesEnabledAsync())) throw new Error('location services disabled');
    if (!isInitialized) {
      setMessage('Préparation du paiement…');
      const init = await initialize();
      if (init?.error) throw init.error;
    }
    if (connectedReader && !!connectedReader.simulated === !!simulated) return;
    setMessage('Activation de Tap to Pay…');
    const found = new Promise((resolve, reject) => {
      readersWaiter.current = resolve;
      setTimeout(() => reject(new Error('timeout: aucun lecteur Tap to Pay trouvé')), 20000);
    });
    const disc = discoverReaders({ discoveryMethod: 'tapToPay', simulated: !!simulated });
    const raced = await Promise.race([found, disc.then((r) => { if (r?.error) throw r.error; return null; })]);
    const readers = raced || (await found);
    await cancelDiscovering().catch(() => {});
    const { error: connErr } = await connectReader({
      discoveryMethod: 'tapToPay',
      reader: readers[0],
      locationId: cfg.locationId,
      merchantDisplayName: cfg.merchantName || 'Nova',
      autoReconnectOnUnexpectedDisconnect: true,
    });
    if (connErr) throw connErr;
  }, [isInitialized, initialize, connectedReader, discoverReaders, cancelDiscovering, connectReader]);

  const runTap = useCallback(async (simulated = false) => {
    setStage('working'); setError(''); setPhase(0);
    try {
      const cfg = await payConfig(true);
      if (!cfg.enabled) throw Object.assign(new Error(''), { code: 'not_configured' });
      setTestMode(!!cfg.testMode);
      await ensureReader(cfg, simulated);
      setMessage('Création du paiement…');
      const intent = await createTapIntent({ amount, ...details });
      activeId.current = intent.id;
      const got = await retrievePaymentIntent(intent.clientSecret);
      if (got.error) throw got.error;
      setPhase(1);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setMessage('Approchez la carte du dos du téléphone');
      const collected = await collectPaymentMethod({ paymentIntent: got.paymentIntent, customerCancellation: 'enableIfAvailable' });
      if (collected.error) throw collected.error;
      setPhase(2);
      setMessage('Autorisation en cours…');
      const confirmed = await confirmPaymentIntent({ paymentIntent: collected.paymentIntent });
      if (confirmed.error) throw confirmed.error;
      await finish(intent.id);
    } catch (e) {
      if (activeId.current) cancelPayment(activeId.current);
      activeId.current = null;
      const text = explain(e);
      if (!alive.current) return;
      if (text === null) { setStage('idle'); return; }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      setStage('error'); setError(text); setErrCode(codeOf(e));
    }
  }, [amount, details, ensureReader, retrievePaymentIntent, collectPaymentMethod, confirmPaymentIntent, finish]);

  // ---- Card number entry (Stripe's page in the app) -------------------------------------------
  const runCard = useCallback(async () => {
    setStage('working'); setError(''); setMessage('Ouverture du formulaire sécurisé…');
    try {
      const s = await createCheckout({ amount, ...details, channel: 'card' });
      activeId.current = s.id;
      const r = await WebBrowser.openAuthSessionAsync(s.url, 'nova://pay-done', { showInRecents: false });
      if (!alive.current) return;
      setMessage('Vérification du paiement…');
      const st = await paymentStatus(s.id).catch(() => null);
      if (st?.paid || r.type === 'success') return finish(s.id);
      cancelPayment(s.id); activeId.current = null;
      setStage('idle');
    } catch (e) {
      const text = explain(e);
      if (!alive.current) return;
      if (text === null) { setStage('idle'); return; }
      setStage('error'); setError(text);
    }
  }, [amount, details, finish]);

  // ---- QR code / link -------------------------------------------------------------------------
  const runLink = useCallback(async () => {
    setStage('working'); setError(''); setMessage('Création du lien de paiement…');
    try {
      const s = await createCheckout({ amount, ...details, channel: 'link' });
      activeId.current = s.id;
      setLink(s.url);
      setStage('qr');
      // Wait for the customer to pay on their phone.
      while (alive.current && activeId.current === s.id) {
        await sleep(2500);
        const st = await paymentStatus(s.id).catch(() => null);
        if (st?.paid) return finish(s.id);
        if (st?.status === 'expired') { setStage('error'); setError('Le lien a expiré. Créez-en un nouveau.'); return; }
      }
    } catch (e) {
      const text = explain(e);
      if (!alive.current) return;
      setStage('error'); setError(text || 'Impossible de créer le lien.');
    }
  }, [amount, details, finish]);

  const start = useCallback((opts) => {
    setErrCode('');
    if (channel === 'tap') return runTap(opts?.simulated);
    if (channel === 'card') return runCard();
    return runLink();
  }, [channel, runTap, runCard, runLink]);

  useEffect(() => {
    alive.current = visible;
    if (visible) {
      setStage('idle'); setError(''); setErrCode(''); setLink(null); activeId.current = null;
      setPaidInfo(null); setPhase(0);
      payConfig().then((c) => { setTestMode(!!c.testMode); setMerchant(c.merchantName || ''); setCurrency(String(c.currency || '').toUpperCase()); }).catch(() => {});
      if (channel !== 'tap') start();
    }
    return () => { alive.current = false; };
  }, [visible]);

  const close = async () => {
    const id = activeId.current;
    activeId.current = null;
    if (stage === 'working' && channel === 'tap') await cancelCollectPaymentMethod().catch(() => {});
    if (id && stage !== 'done') {
      // A customer may have paid a second before the agent closed: check before cancelling.
      const st = await paymentStatus(id).catch(() => null);
      if (st?.paid) { activeId.current = id; return finish(id); }
      cancelPayment(id);
    }
    onClose();
  };

  const smsLink = () => {
    const body = `Votre paiement de ${money(amount)} : ${link}`;
    const to = details?.donorPhone ? details.donorPhone.replace(/[^\d+]/g, '') : '';
    Linking.openURL(`sms:${to}${Platform.OS === 'ios' ? '&' : '?'}body=${encodeURIComponent(body)}`).catch(() => Share.share({ message: body }));
  };

  const insets = useSafeAreaInsets();
  const waitingCard = channel === 'tap' && stage === 'working' && phase === 1;
  const brand = paidInfo?.brand ? String(paidInfo.brand).replace(/^\w/, (c) => c.toUpperCase()) : null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close} statusBarTranslucent>
      <StatusBar barStyle="dark-content" />
      <LinearGradient colors={[COLORS.bgTop, '#F1EEE4', COLORS.bgBottom]} locations={[0, 0.55, 1]} style={[st.screen, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 18 }]}>
        {/* Top bar */}
        <View style={st.top}>
          {stage !== 'done' ? (
            <TouchableOpacity onPress={close} style={st.roundBtn} accessibilityLabel="Annuler le paiement">
              <Ionicons name="close" size={20} color={INK} />
            </TouchableOpacity>
          ) : <View style={st.roundSpacer} />}
          <View style={[st.pill, testMode && st.pillTest]}>
            <Ionicons name={testMode ? 'flask-outline' : 'lock-closed'} size={12} color={INK} />
            <Text style={st.pillText}>{testMode ? 'Mode test · aucun prélèvement' : 'Sécurisé par Stripe'}</Text>
          </View>
          <View style={st.roundSpacer} />
        </View>

        {/* Amount */}
        <View style={st.amountBlock}>
          <Text style={st.method}>{TITLES[channel] || 'Paiement'}</Text>
          <View style={st.amountRow}>
            {/* Android shrinks auto-fitted text to nothing inside a row: size it from its length instead. */}
            <Text style={[st.amount, { fontSize: money(amount).length <= 8 ? 72 : money(amount).length <= 11 ? 58 : 46 }]} numberOfLines={1}>{money(amount)}</Text>
            {currency ? <Text style={st.currency}>{currency}</Text> : null}
          </View>
          {(details?.description || merchant) ? (
            <Text style={st.sub} numberOfLines={1}>{[details?.description, merchant].filter(Boolean).join(' · ')}</Text>
          ) : null}
        </View>

        {/* Centre */}
        <View style={st.stageArea}>
          {channel === 'tap' && (stage === 'idle' || stage === 'working') && (
            <>
              <Contactless active={waitingCard} busy={stage === 'working' && !waitingCard} />
              <Text style={st.lead}>
                {stage === 'idle' ? 'Le client approche sa carte, son téléphone ou sa montre du dos de votre téléphone.' : message}
              </Text>
              {stage === 'working' && <Steps phase={phase} />}
            </>
          )}

          {channel !== 'tap' && stage === 'idle' && (
            <View style={st.iconBig}><Ionicons name={channel === 'card' ? 'keypad-outline' : 'qr-code-outline'} size={44} color={INK} /></View>
          )}

          {channel !== 'tap' && stage === 'working' && (
            <>
              <View style={st.iconBig}><ActivityIndicator size="large" color={INK} /></View>
              <Text style={st.lead}>{message}</Text>
            </>
          )}

          {stage === 'qr' && link && (
            <>
              <View style={st.qrBox}><QRCode value={link} size={210} color={INK} backgroundColor="#FFFFFF" /></View>
              <Text style={st.lead}>Le client scanne ce code avec l’appareil photo de son téléphone, puis paie par carte, Apple Pay ou Google Pay.</Text>
              <View style={st.waiting}><Dot /><Text style={st.waitingText}>En attente du paiement</Text></View>
            </>
          )}

          {stage === 'done' && <Success brand={brand} last4={paidInfo?.last4} />}

          {stage === 'error' && (
            <View style={st.errCard}>
              <View style={st.errIcon}><Ionicons name="close" size={26} color="#FFF" /></View>
              <Text style={st.errTitle}>Paiement non effectué</Text>
              <Text style={st.errText}>{error}</Text>
              {errCode ? <Text selectable style={st.code}>Code Stripe : {errCode}</Text> : null}
              <Text style={st.errHint}>Aucun montant n’a été prélevé.</Text>
            </View>
          )}
        </View>

        {/* Bottom */}
        <View style={st.bottom}>
          {channel === 'tap' && stage === 'idle' && (
            <>
              <View style={st.accept}>
                {['Visa', 'Mastercard', 'Amex', 'Apple Pay', 'Google Pay'].map((b) => <Text key={b} style={st.acceptChip}>{b}</Text>)}
              </View>
              <Primary label={`Encaisser ${money(amount)}`} icon="phone-portrait-outline" onPress={() => start()} />
              {testMode && (
                <TouchableOpacity style={st.ghost} onPress={() => start({ simulated: true })}>
                  <Text style={st.ghostText}>Simuler un paiement test (sans carte)</Text>
                </TouchableOpacity>
              )}
            </>
          )}
          {channel !== 'tap' && stage === 'idle' && (
            <Primary label={channel === 'card' ? 'Ouvrir le formulaire' : 'Créer le QR code'} icon="arrow-forward" onPress={() => start()} />
          )}
          {stage === 'working' && (
            <TouchableOpacity style={st.outline} onPress={close}><Text style={st.ghostText}>Annuler</Text></TouchableOpacity>
          )}
          {stage === 'qr' && (
            <TouchableOpacity style={st.outline} onPress={smsLink}>
              <Ionicons name="chatbubble-outline" size={16} color={INK} />
              <Text style={st.ghostText}>Envoyer le lien par SMS</Text>
            </TouchableOpacity>
          )}
          {stage === 'error' && (
            <>
              <Primary label="Réessayer" icon="refresh" onPress={() => start()} />
              <TouchableOpacity style={st.ghost} onPress={close}><Text style={st.ghostText}>Choisir un autre moyen de paiement</Text></TouchableOpacity>
            </>
          )}
        </View>
      </LinearGradient>
    </Modal>
  );
}

function Primary({ label, icon, onPress }) {
  return (
    <TouchableOpacity style={st.primary} onPress={onPress} activeOpacity={0.85}>
      <Text style={st.primaryText}>{label}</Text>
      <View style={st.primaryDot}><Ionicons name={icon} size={20} color={INK} /></View>
    </TouchableOpacity>
  );
}

// The contactless mark: still when idle, rings ripple outward while the card is awaited.
function Contactless({ active, busy }) {
  const rings = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const breathe = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!active) { rings.forEach((r) => r.setValue(0)); return; }
    const loops = rings.map((r, i) => Animated.loop(Animated.sequence([
      Animated.delay(i * 600),
      Animated.timing(r, { toValue: 1, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(r, { toValue: 0, duration: 0, useNativeDriver: true }),
    ])));
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [active]);
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(breathe, { toValue: 0, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    l.start();
    return () => l.stop();
  }, []);
  const scale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, active ? 1.06 : 1.02] });
  return (
    <View style={st.tapWrap}>
      {active && rings.map((r, i) => (
        <Animated.View key={i} style={[st.ripple, {
          opacity: r.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0.55, 0] }),
          transform: [{ scale: r.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1.9] }) }],
        }]} />
      ))}
      <View style={st.halo} />
      <Animated.View style={[st.tapCore, { transform: [{ scale }] }]}>
        {busy ? <ActivityIndicator size="large" color={INK} /> : <Ionicons name="wifi" size={54} color={INK} style={{ transform: [{ rotate: '90deg' }] }} />}
      </Animated.View>
    </View>
  );
}

const STEP_LABELS = ['Préparation', 'Lecture de la carte', 'Autorisation'];
function Steps({ phase }) {
  return (
    <View style={st.steps}>
      {STEP_LABELS.map((l, i) => (
        <View key={l} style={st.step}>
          <View style={[st.stepBar, i < phase && st.stepDone, i === phase && st.stepNow]} />
          <Text style={[st.stepText, i <= phase && { color: INK }]}>{l}</Text>
        </View>
      ))}
    </View>
  );
}

function Dot() {
  const a = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([
      Animated.timing(a, { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.timing(a, { toValue: 0.3, duration: 700, useNativeDriver: true }),
    ]));
    l.start(); return () => l.stop();
  }, []);
  return <Animated.View style={[st.dot, { opacity: a }]} />;
}

function Success({ brand, last4 }) {
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(pop, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }).start(); }, []);
  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={[st.okCircle, { transform: [{ scale: pop }] }]}>
        <Ionicons name="checkmark" size={64} color={INK} />
      </Animated.View>
      <Text style={st.okText}>Paiement accepté</Text>
      {brand ? <Text style={st.okCard}>{brand}{last4 ? `  ••••  ${last4}` : ''}</Text> : null}
    </View>
  );
}

const st = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 22 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  roundBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  roundSpacer: { width: 44, height: 44 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.75)' },
  pillTest: { backgroundColor: COLORS.butter },
  pillText: { fontSize: 12, color: INK },

  amountBlock: { alignItems: 'center', marginTop: 26 },
  method: { fontSize: 14, color: COLORS.textMuted },
  amountRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', marginTop: 4, alignSelf: 'stretch' },
  amount: { fontSize: 72, fontWeight: '200', color: INK, letterSpacing: -2, includeFontPadding: false },
  currency: { fontSize: 14, color: COLORS.textMuted, marginTop: 14, marginLeft: 6 },
  sub: { fontSize: 14, color: COLORS.textMuted, marginTop: 2, maxWidth: 300 },

  stageArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tapWrap: { width: 260, height: 260, alignItems: 'center', justifyContent: 'center' },
  ripple: { position: 'absolute', width: 150, height: 150, borderRadius: 75, borderWidth: 2, borderColor: YELLOW },
  halo: { position: 'absolute', width: 196, height: 196, borderRadius: 98, backgroundColor: 'rgba(249,213,74,0.22)' },
  tapCore: { width: 140, height: 140, borderRadius: 70, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#C9A422', shadowOpacity: 0.35, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  lead: { fontSize: 16, color: INK, textAlign: 'center', lineHeight: 23, marginTop: 18, maxWidth: 300 },

  steps: { flexDirection: 'row', gap: 8, marginTop: 26, alignSelf: 'stretch' },
  step: { flex: 1 },
  stepBar: { height: 4, borderRadius: 2, backgroundColor: 'rgba(38,38,38,0.1)' },
  stepDone: { backgroundColor: INK },
  stepNow: { backgroundColor: YELLOW },
  stepText: { fontSize: 11, color: COLORS.textMuted, marginTop: 6, textAlign: 'center' },

  iconBig: { width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center' },
  qrBox: { padding: 18, backgroundColor: '#FFF', borderRadius: 28 },
  waiting: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 14 },
  waitingText: { fontSize: 14, color: COLORS.textMuted },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: YELLOW },

  okCircle: { width: 150, height: 150, borderRadius: 75, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },
  okText: { fontSize: 26, fontWeight: '300', color: INK, marginTop: 22 },
  okCard: { fontSize: 15, color: COLORS.textMuted, marginTop: 6, letterSpacing: 0.5 },

  errCard: { alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 28, padding: 24, alignItems: 'center' },
  errIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#D9534F', alignItems: 'center', justifyContent: 'center' },
  errTitle: { fontSize: 20, fontWeight: '400', color: INK, marginTop: 14 },
  errText: { fontSize: 15, color: COLORS.textMuted, textAlign: 'center', lineHeight: 21, marginTop: 6 },
  errHint: { fontSize: 13, color: COLORS.textMuted, marginTop: 12 },
  code: { fontSize: 12, color: COLORS.textMuted, marginTop: 10, textAlign: 'center' },

  bottom: { gap: 4 },
  accept: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5, marginBottom: 14 },
  acceptChip: { fontSize: 11, color: INK, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.7)', overflow: 'hidden' },
  primary: { height: 60, borderRadius: 30, backgroundColor: INK, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 26, paddingRight: 8 },
  primaryText: { color: '#FFF', fontSize: 17, fontWeight: '500' },
  primaryDot: { width: 46, height: 46, borderRadius: 23, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },
  ghost: { alignItems: 'center', paddingVertical: 14 },
  ghostText: { fontSize: 15, color: INK },
  outline: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', height: 54, borderRadius: 27, borderWidth: 1, borderColor: 'rgba(38,38,38,0.18)' },
});
