// Takes a card payment for a visit, three ways:
//  tap  – Tap to Pay: the customer taps their card or phone on the back of the agent's phone
//  card – the card number is typed on Stripe's secure page, inside the app
//  link – a QR code / SMS link: the customer pays on their own phone (Apple Pay, Google Pay, card)
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, Modal, TouchableOpacity, ActivityIndicator, StyleSheet, Platform, Linking, Share } from 'react-native';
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
    setStage('done');
    setTimeout(() => alive.current && onPaid({ ...st, channel, ...extra }), 900);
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
    setStage('working'); setError('');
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
      setMessage('Approchez la carte ou le téléphone du client du dos de votre téléphone');
      const collected = await collectPaymentMethod({ paymentIntent: got.paymentIntent, customerCancellation: 'enableIfAvailable' });
      if (collected.error) throw collected.error;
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
      payConfig().then((c) => setTestMode(!!c.testMode));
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

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={close}>
      <View style={st.bg}>
        <View style={st.card}>
          <View style={st.head}>
            <View style={{ flex: 1 }}>
              <Text style={st.title}>{TITLES[channel] || 'Paiement'}</Text>
              <Text style={st.muted}>{testMode ? 'Mode test Stripe · aucun vrai prélèvement' : 'Paiement sécurisé par Stripe'}</Text>
            </View>
            {stage !== 'done' && (
              <TouchableOpacity onPress={close} style={st.close} accessibilityLabel="Annuler le paiement">
                <Ionicons name="close" size={18} color={INK} />
              </TouchableOpacity>
            )}
          </View>

          <Text style={st.amount}>{money(amount)}</Text>

          {stage === 'idle' && channel === 'tap' && (
            <>
              <View style={st.tapArt}>
                <View style={st.tapRing}><Ionicons name="wifi" size={40} color={INK} style={{ transform: [{ rotate: '90deg' }] }} /></View>
              </View>
              <Text style={st.lead}>Le client approche sa carte, son téléphone ou sa montre du dos de votre téléphone.</Text>
              <TouchableOpacity style={st.primary} onPress={() => start()}>
                <Text style={st.primaryText}>Encaisser {money(amount)}</Text>
                <View style={st.primaryDot}><Ionicons name="card-outline" size={18} color={INK} /></View>
              </TouchableOpacity>
              {testMode && (
                <TouchableOpacity style={st.ghost} onPress={() => start({ simulated: true })}>
                  <Text style={st.ghostText}>Simuler un paiement test (sans carte)</Text>
                </TouchableOpacity>
              )}
            </>
          )}

          {stage === 'idle' && channel !== 'tap' && (
            <TouchableOpacity style={st.primary} onPress={() => start()}>
              <Text style={st.primaryText}>{channel === 'card' ? 'Ouvrir le formulaire' : 'Créer le QR code'}</Text>
              <View style={st.primaryDot}><Ionicons name="arrow-forward" size={18} color={INK} /></View>
            </TouchableOpacity>
          )}

          {stage === 'working' && (
            <View style={st.center}>
              <ActivityIndicator size="large" color={INK} />
              <Text style={[st.lead, { marginTop: 16 }]}>{message}</Text>
            </View>
          )}

          {stage === 'qr' && link && (
            <View style={st.center}>
              <View style={st.qrBox}><QRCode value={link} size={200} color={INK} backgroundColor="#FFFFFF" /></View>
              <Text style={st.lead}>Le client scanne ce code avec l’appareil photo de son téléphone et paie par carte, Apple Pay ou Google Pay.</Text>
              <View style={st.waiting}><ActivityIndicator size="small" color={INK} /><Text style={st.muted}>En attente du paiement…</Text></View>
              <TouchableOpacity style={st.ghostOutline} onPress={smsLink}>
                <Ionicons name="chatbubble-outline" size={16} color={INK} />
                <Text style={st.ghostText}>Envoyer le lien par SMS</Text>
              </TouchableOpacity>
            </View>
          )}

          {stage === 'done' && (
            <View style={st.center}>
              <View style={st.okCircle}><Ionicons name="checkmark" size={40} color={INK} /></View>
              <Text style={st.okText}>Paiement accepté</Text>
            </View>
          )}

          {stage === 'error' && (
            <View style={st.center}>
              <View style={st.errCircle}><Ionicons name="alert" size={30} color="#FFF" /></View>
              <Text style={[st.lead, { color: INK }]}>{error}</Text>
              {errCode ? <Text selectable style={st.code}>Code Stripe : {errCode}</Text> : null}
              <TouchableOpacity style={[st.primary, { alignSelf: 'stretch' }]} onPress={() => start()}>
                <Text style={st.primaryText}>Réessayer</Text>
                <View style={st.primaryDot}><Ionicons name="refresh" size={18} color={INK} /></View>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  bg: { flex: 1, backgroundColor: 'rgba(38,38,38,0.55)', justifyContent: 'flex-end' },
  card: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: 36, minHeight: 460 },
  head: { flexDirection: 'row', alignItems: 'flex-start' },
  title: { fontSize: 22, fontWeight: '300', color: INK },
  muted: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F2F1ED', alignItems: 'center', justifyContent: 'center' },
  amount: { fontSize: 56, fontWeight: '200', color: INK, textAlign: 'center', marginTop: 18, letterSpacing: -2 },
  tapArt: { alignItems: 'center', marginVertical: 18 },
  tapRing: { width: 112, height: 112, borderRadius: 56, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },
  lead: { fontSize: 15, color: COLORS.textMuted, textAlign: 'center', lineHeight: 21, marginBottom: 18, maxWidth: 320, alignSelf: 'center' },
  center: { alignItems: 'center', marginTop: 18 },
  primary: { height: 56, borderRadius: 28, backgroundColor: INK, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 24, paddingRight: 6, marginTop: 6 },
  primaryText: { color: '#FFF', fontSize: 16, fontWeight: '500' },
  primaryDot: { width: 44, height: 44, borderRadius: 22, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },
  ghost: { alignItems: 'center', paddingVertical: 14 },
  ghostOutline: { flexDirection: 'row', gap: 8, alignItems: 'center', height: 44, paddingHorizontal: 18, borderRadius: 22, borderWidth: 1, borderColor: COLORS.line, marginTop: 6 },
  ghostText: { fontSize: 14, color: INK },
  qrBox: { padding: 14, backgroundColor: '#FFF', borderRadius: 20, borderWidth: 1, borderColor: COLORS.line, marginBottom: 16 },
  code: { fontSize: 12, color: COLORS.textMuted, marginTop: -8, marginBottom: 16, textAlign: 'center' },
  waiting: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 8 },
  okCircle: { width: 84, height: 84, borderRadius: 42, backgroundColor: YELLOW, alignItems: 'center', justifyContent: 'center' },
  okText: { fontSize: 20, fontWeight: '300', color: INK, marginTop: 14 },
  errCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#D9534F', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
});
