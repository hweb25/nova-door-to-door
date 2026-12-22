// Opening sequence: the N is drawn in one stroke, the dot lands, the name appears,
// then the screen lifts away to reveal the app. About 1.9 s, shorter with reduced motion.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, AccessibilityInfo, Text } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';

const INK = '#262626';
const YELLOW = '#F9D54A';
const N_PATH = 'M404 645 V378 L620 645 V378';
const N_LENGTH = 267 + Math.hypot(216, 267) + 267; // left stem, diagonal, right stem
const RING = 2 * Math.PI * 262;

const APath = Animated.createAnimatedComponent(Path);
const ACircle = Animated.createAnimatedComponent(Circle);

export default function WelcomeSplash({ onReady, onDone }) {
  const draw = useRef(new Animated.Value(0)).current;
  const ring = useRef(new Animated.Value(0)).current;
  const dot = useRef(new Animated.Value(0)).current;
  const word = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(0)).current;
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((reduce) => {
      if (!alive) return;
      if (reduce) {
        [draw, ring, dot, word].forEach((v) => v.setValue(1));
        Animated.timing(out, { toValue: 1, duration: 250, delay: 500, useNativeDriver: true }).start(finish);
        return;
      }
      Animated.sequence([
        Animated.delay(120),
        Animated.parallel([
          Animated.timing(draw, { toValue: 1, duration: 720, easing: Easing.bezier(0.65, 0, 0.35, 1), useNativeDriver: false }),
          Animated.timing(ring, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
        ]),
        Animated.parallel([
          Animated.spring(dot, { toValue: 1, friction: 6, tension: 160, useNativeDriver: true }),
          Animated.timing(word, { toValue: 1, duration: 420, delay: 140, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        ]),
        Animated.delay(420),
        Animated.timing(out, { toValue: 1, duration: 420, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      ]).start(finish);
      // A light tap as the dot lands.
      setTimeout(() => { if (alive) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); }, 120 + 720 + 60);
    });
    return () => { alive = false; };
  }, []);

  function finish() { setGone(true); onDone?.(); }
  if (gone) return null;

  const dash = draw.interpolate({ inputRange: [0, 1], outputRange: [N_LENGTH, 0] });
  const ringDash = ring.interpolate({ inputRange: [0, 1], outputRange: [RING, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      onLayout={onReady}
      style={[StyleSheet.absoluteFill, s.root, {
        opacity: out.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
      }]}
      accessible
      accessibilityLabel="Nova"
    >
      <Animated.View style={{ alignItems: 'center', transform: [
        { scale: out.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) },
        { translateY: out.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }) },
      ] }}>
        <Svg width={176} height={176} viewBox="236 236 552 552">
          <ACircle cx={512} cy={512} r={262} fill="none" stroke={YELLOW} strokeOpacity={0.18} strokeWidth={4}
            strokeDasharray={`${RING} ${RING}`} strokeDashoffset={ringDash} rotation={-90} origin="512, 512" />
          <APath d={N_PATH} fill="none" stroke={YELLOW} strokeWidth={56} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={`${N_LENGTH} ${N_LENGTH}`} strokeDashoffset={dash} />
        </Svg>
        <Animated.View style={[s.dot, { opacity: dot, transform: [{ scale: dot }] }]} />
        <Animated.View style={{ opacity: word, transform: [{ translateY: word.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
          <Text style={s.word}>Nova</Text>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

// The dot sits where it does on the app icon: upper right of the N.
const SCALE = 176 / 552;
const s = StyleSheet.create({
  root: { backgroundColor: INK, alignItems: 'center', justifyContent: 'center', zIndex: 1000, elevation: 1000 },
  dot: {
    position: 'absolute', width: 54 * SCALE * 1.0, height: 54 * SCALE, borderRadius: 27 * SCALE, backgroundColor: YELLOW,
    left: (681 - 236 - 27) * SCALE, top: (348 - 236 - 27) * SCALE,
  },
  word: { color: '#FFFFFF', fontSize: 30, fontWeight: '200', letterSpacing: 2, marginTop: 18 },
});
