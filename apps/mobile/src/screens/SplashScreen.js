import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView, TouchableOpacity, StatusBar, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: 1,
    title: "Collectez avec impact",
    subtitle: "Optimisez vos tournées",
    description: "Gérez vos missions de collecte, suivez vos objectifs et maximisez votre performance sur le terrain.",
    icon: "rocket-outline",
    colors: ['#262626', '#000000'],
  },
  {
    id: 2,
    title: "Suivi en temps réel",
    subtitle: "Tout est transparent",
    description: "Visualisez vos statistiques, commissions et progression en temps réel depuis votre tableau de bord.",
    icon: "analytics-outline",
    colors: ['#262626', '#3A3A3A'],
  },
  {
    id: 3,
    title: "Performez ensemble",
    subtitle: "Atteignez vos objectifs",
    description: "Rejoignez une équipe motivée, comparez vos résultats et grimpez dans le classement.",
    icon: "trophy-outline",
    colors: ['#F59E0B', '#D97706'],
  },
];

const OnboardingScreen = ({ onComplete, navigation }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef(null);

  const handleScroll = (event) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  const goToNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      const next = currentIndex + 1;
      scrollViewRef.current?.scrollTo({ x: next * width, animated: true });
      setCurrentIndex(next);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    if (navigation) navigation.navigate('Login');
    else if (onComplete) onComplete();
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#262626', '#3A3A3A']} style={StyleSheet.absoluteFill} />

      {/* Skip */}
      <SafeAreaView style={styles.skipWrap}>
        <TouchableOpacity onPress={handleComplete} style={styles.skipBtn}>
          <Text style={styles.skipText}>Passer</Text>
        </TouchableOpacity>
      </SafeAreaView>

      {/* Slides */}
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {SLIDES.map((slide) => (
          <View key={slide.id} style={styles.slide}>
            <View style={styles.iconSection}>
              <LinearGradient colors={slide.colors} style={styles.iconCircle}>
                <Ionicons name={slide.icon} size={64} color="#FFF" />
              </LinearGradient>
            </View>
            <View style={styles.textSection}>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.subtitle}>{slide.subtitle}</Text>
              <Text style={styles.description}>{slide.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Dots + Button */}
      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentIndex ? styles.dotActive : styles.dotInactive]} />
          ))}
        </View>

        <TouchableOpacity onPress={goToNext} style={styles.nextBtn} activeOpacity={0.85}>
          <LinearGradient
            colors={SLIDES[currentIndex].colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nextGradient}
          >
            <Text style={styles.nextText}>
              {currentIndex === SLIDES.length - 1 ? "C'est parti" : "Suivant"}
            </Text>
            <Ionicons name="arrow-forward" size={20} color="#FFF" />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#262626' },
  skipWrap: { position: 'absolute', top: 0, right: 0, zIndex: 10 },
  skipBtn: { padding: 20, paddingTop: 50 },
  skipText: { color: '#64748B', fontSize: 15, fontWeight: '500' },

  scrollView: { flex: 1 },
  slide: { width, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },

  iconSection: { marginBottom: 48 },
  iconCircle: {
    width: 140, height: 140, borderRadius: 40,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#262626', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 10,
  },

  textSection: { alignItems: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: '#F7F5EF', textAlign: 'center', letterSpacing: -0.5 },
  subtitle: { fontSize: 16, fontWeight: '600', color: '#262626', textAlign: 'center', marginTop: 8 },
  description: { fontSize: 15, color: '#94A3B8', textAlign: 'center', lineHeight: 24, marginTop: 16, paddingHorizontal: 10 },

  footer: { paddingHorizontal: 40, paddingBottom: 40, alignItems: 'center' },
  dots: { flexDirection: 'row', marginBottom: 24 },
  dot: { height: 8, borderRadius: 4, marginHorizontal: 4 },
  dotActive: { width: 28, backgroundColor: '#F9D54A' },
  dotInactive: { width: 8, backgroundColor: '#334155' },

  nextBtn: { width: '100%', borderRadius: 16, overflow: 'hidden' },
  nextGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8 },
  nextText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
});

export default OnboardingScreen;
