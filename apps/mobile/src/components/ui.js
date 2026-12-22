// Shared building blocks so every tab looks like the same app.
import React from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, ActivityIndicator, Animated, Easing, AccessibilityInfo, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../theme';

export const money = (n) => `${Math.round(Number(n) || 0).toLocaleString('fr-CA')} $`;

export function Screen({ children, refreshing, onRefresh, loading }) {
  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <LinearGradient colors={[COLORS.bgTop, COLORS.bg, COLORS.bgBottom]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {loading ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={COLORS.ink} /></View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
            refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} colors={[COLORS.ink]} tintColor={COLORS.ink} /> : undefined}
          >
            {children}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

export function Title({ children, sub }) {
  return (
    <View style={{ marginTop: 20, marginBottom: 4 }}>
      <Text style={ui.title}>{children}</Text>
      {sub ? <Text style={ui.sub}>{sub}</Text> : null}
    </View>
  );
}

export function Segments({ value, onChange, options }) {
  return (
    <View style={ui.seg}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <TouchableOpacity key={o.key} onPress={() => onChange(o.key)} style={[ui.segItem, on && ui.segOn]} accessibilityState={{ selected: on }}>
            <Text style={[ui.segText, on && { color: COLORS.white }]}>{o.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function Card({ title, right, children, style }) {
  return (
    <View style={[ui.card, style]}>
      {title ? (
        <View style={ui.cardHead}>
          <Text style={ui.cardTitle}>{title}</Text>
          {right ? <Text style={ui.cardRight}>{right}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export function Big({ value, label, small, format }) {
  const st = [ui.big, small && { fontSize: 32 }];
  return (
    <View style={{ flex: 1 }}>
      {typeof value === 'number'
        ? <CountUp value={value} format={format} style={st} numberOfLines={1} adjustsFontSizeToFit />
        : <Text style={st} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>}
      <Text style={ui.bigLabel}>{label}</Text>
    </View>
  );
}

export function Empty({ title, children }) {
  return (
    <View style={{ paddingVertical: 24, alignItems: 'center' }}>
      <Text style={{ fontSize: 15, color: COLORS.ink }}>{title}</Text>
      {children ? <Text style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 4, textAlign: 'center', maxWidth: 260 }}>{children}</Text> : null}
    </View>
  );
}

export function dayLabel(d) {
  const day = new Date(d); day.setHours(0, 0, 0, 0);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.round((today - day) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Hier';
  const s = day.toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const ui = StyleSheet.create({
  title: { fontSize: 38, fontWeight: '200', color: COLORS.ink, letterSpacing: -1 },
  sub: { fontSize: 14, color: COLORS.textMuted, marginTop: 4 },
  seg: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 999, padding: 4, marginTop: 18, alignSelf: 'flex-start' },
  segItem: { height: 34, paddingHorizontal: 16, borderRadius: 999, justifyContent: 'center' },
  segOn: { backgroundColor: COLORS.ink },
  segText: { fontSize: 13, color: COLORS.ink },
  card: { backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 24, padding: 18, marginTop: 12 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 },
  cardTitle: { fontSize: 17, color: COLORS.ink },
  cardRight: { fontSize: 13, color: COLORS.textMuted },
  big: { fontSize: 44, fontWeight: '200', color: COLORS.ink, letterSpacing: -1.5 },
  bigLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.line },
});

// ---------- Motion ----------

let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled?.().then((v) => { reduceMotion = !!v; }).catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v) => { reduceMotion = !!v; });

/** A number that counts up to its value when it first appears or changes. */
export function CountUp({ value, format = (n) => String(Math.round(n)), style, duration = 900, ...rest }) {
  const target = Number(value) || 0;
  const anim = React.useRef(new Animated.Value(0)).current;
  const [shown, setShown] = React.useState(reduceMotion ? target : 0);
  React.useEffect(() => {
    if (reduceMotion) { setShown(target); return; }
    const id = anim.addListener(({ value: v }) => setShown(v));
    Animated.timing(anim, { toValue: target, duration, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [target]);
  return <Text style={style} {...rest}>{format(shown)}</Text>;
}

/** Grows from 0 to `to` (0..1) once, with an optional delay; children read `progress`. */
export function useGrow(to, delay = 0, duration = 700) {
  const v = React.useRef(new Animated.Value(reduceMotion ? to : 0)).current;
  React.useEffect(() => {
    if (reduceMotion) { v.setValue(to); return; }
    Animated.timing(v, { toValue: to, duration, delay, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [to]);
  return v;
}

/** Pressable that sinks slightly under the finger. */
export function Press({ style, children, scale = 0.97, ...rest }) {
  const v = React.useRef(new Animated.Value(1)).current;
  const to = (x) => Animated.spring(v, { toValue: x, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable onPressIn={() => to(scale)} onPressOut={() => to(1)} style={{ flex: StyleSheet.flatten(style)?.flex }} {...rest}>
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/** Light-up dots, one after the other, up to `lit`. */
export function Dots({ total, lit, style, dotStyle, onStyle }) {
  const v = React.useRef(new Animated.Value(reduceMotion ? lit : 0)).current;
  const [n, setN] = React.useState(reduceMotion ? lit : 0);
  React.useEffect(() => {
    if (reduceMotion) { setN(lit); return; }
    const id = v.addListener(({ value }) => setN(Math.round(value)));
    Animated.timing(v, { toValue: lit, duration: 40 * lit + 200, delay: 250, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    return () => v.removeListener(id);
  }, [lit]);
  return (
    <View style={style}>
      {Array.from({ length: total }, (_, i) => <View key={i} style={[dotStyle, i < n && onStyle]} />)}
    </View>
  );
}

/** Springs into place when mounted, used for confirmations. */
export function PopIn({ children, style, delay = 0 }) {
  const v = React.useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  React.useEffect(() => {
    if (!reduceMotion) Animated.spring(v, { toValue: 1, delay, friction: 6, tension: 120, useNativeDriver: true }).start();
  }, []);
  return <Animated.View style={[style, { opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>{children}</Animated.View>;
}
