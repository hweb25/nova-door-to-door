// Nova's own dialog, in place of Android's grey system box. Mounted once in App.js, it takes
// over Alert.alert, so every existing call (title, message, buttons) gets the app's look.
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Easing, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS } from '../theme';

const INK = COLORS.ink;
const RED = '#D9534F';
let push = null;
const queue = [];

function open(title, message, buttons, options) {
  const item = { title: title || '', message: message || '', buttons: buttons?.length ? buttons : [{ text: 'OK' }], options: options || {} };
  if (push) push(item); else queue.push(item);
}

// Take over Alert.alert for the whole app.
Alert.alert = open;

export default function AppDialog() {
  const [items, setItems] = useState([]);
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(0)).current;
  const current = items[0];

  useEffect(() => {
    push = (it) => setItems((l) => [...l, it]);
    if (queue.length) setItems((l) => [...l, ...queue.splice(0)]);
    return () => { push = null; };
  }, []);

  useEffect(() => {
    if (!current) return;
    fade.setValue(0); rise.setValue(0);
    const danger = current.buttons.some((b) => b.style === 'destructive');
    Haptics.impactAsync(danger ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.spring(rise, { toValue: 1, friction: 8, tension: 90, useNativeDriver: true }),
    ]).start();
  }, [current]);

  const close = (btn) => {
    Animated.timing(fade, { toValue: 0, duration: 140, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => {
      setItems((l) => l.slice(1));
      setTimeout(() => btn?.onPress?.(), 0);
    });
  };

  if (!current) return null;
  const { title, message, buttons, options } = current;
  const cancelBtn = buttons.find((b) => b.style === 'cancel');
  const dismissable = !!cancelBtn || buttons.length === 1 || options.cancelable;
  const danger = buttons.some((b) => b.style === 'destructive');
  // The main action goes last and is filled; cancel stays quiet.
  const ordered = [...buttons.filter((b) => b.style === 'cancel'), ...buttons.filter((b) => b.style !== 'cancel')];
  const side = ordered.length === 2;

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={() => dismissable && close(cancelBtn || (buttons.length === 1 ? buttons[0] : null))}>
      <Animated.View style={[st.bg, { opacity: fade }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => dismissable && close(cancelBtn || (buttons.length === 1 ? buttons[0] : null))} accessibilityLabel="Fermer" />
        <Animated.View style={[st.card, { opacity: fade, transform: [
          { translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
          { scale: rise.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
        ] }]} accessibilityViewIsModal>
          <View style={[st.badge, danger && st.badgeDanger]}>
            <View style={[st.badgeDot, danger && { backgroundColor: RED }]} />
          </View>
          {!!title && <Text style={st.title}>{title}</Text>}
          {!!message && <Text style={st.message}>{message}</Text>}
          <View style={[st.actions, side ? st.row : st.col]}>
            {ordered.map((b, i) => {
              const isCancel = b.style === 'cancel';
              const isDanger = b.style === 'destructive';
              const filled = !isCancel && (i === ordered.length - 1 || ordered.length === 1);
              return (
                <TouchableOpacity key={`${b.text}-${i}`} activeOpacity={0.85} onPress={() => close(b)}
                  style={[st.btn, side && { flex: 1 }, filled ? (isDanger ? st.btnDanger : st.btnInk) : isDanger ? st.btnDangerSoft : st.btnSoft]}>
                  <Text style={[st.btnText, filled ? { color: '#FFF' } : isDanger ? { color: RED } : { color: INK }]} numberOfLines={1}>{b.text || 'OK'}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const st = StyleSheet.create({
  bg: { flex: 1, backgroundColor: 'rgba(38,38,38,0.45)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 30, padding: 24, paddingTop: 22,
    shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 30, shadowOffset: { width: 0, height: 14 }, elevation: 14 },
  badge: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.butter, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  badgeDanger: { backgroundColor: '#FBE3E2' },
  badgeDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.yellow },
  title: { fontSize: 22, fontWeight: '300', color: INK, letterSpacing: -0.3 },
  message: { fontSize: 15, color: COLORS.textMuted, lineHeight: 22, marginTop: 8 },
  actions: { marginTop: 22, gap: 10 },
  row: { flexDirection: 'row' },
  col: { flexDirection: 'column-reverse' },
  btn: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  btnInk: { backgroundColor: INK },
  btnDanger: { backgroundColor: RED },
  btnSoft: { backgroundColor: '#F2F0EA' },
  btnDangerSoft: { backgroundColor: '#FBE3E2' },
  btnText: { fontSize: 16, fontWeight: '500' },
});
