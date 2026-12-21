import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const MODULES = [
  {
    id: 1, title: 'Introduction à la collecte',
    description: 'Les bases de la collecte de dons : approche, présentation et premiers pas sur le terrain.',
    icon: 'school', color: '#262626', duration: '15 min', lessons: 4, progress: 100,
  },
  {
    id: 2, title: 'Techniques de communication',
    description: 'Comment aborder les donateurs avec confiance et professionnalisme.',
    icon: 'record-voice-over', color: '#262626', duration: '25 min', lessons: 6, progress: 75,
  },
  {
    id: 3, title: 'Gestion des objections',
    description: 'Répondre aux questions, hésitations et objections courantes.',
    icon: 'forum', color: '#F59E0B', duration: '20 min', lessons: 5, progress: 40,
  },
  {
    id: 4, title: "Utilisation de l'application",
    description: 'Maîtriser toutes les fonctionnalités de l\'application mobile.',
    icon: 'phone-android', color: '#3B82F6', duration: '10 min', lessons: 3, progress: 0,
  },
  {
    id: 5, title: 'Sécurité et conformité',
    description: 'Règles de sécurité, protection des données et conformité légale.',
    icon: 'security', color: '#EF4444', duration: '15 min', lessons: 4, progress: 0,
  },
  {
    id: 6, title: 'Rapport et suivi',
    description: 'Comprendre vos statistiques, rapports et indicateurs de performance.',
    icon: 'assessment', color: '#8B5CF6', duration: '12 min', lessons: 3, progress: 0,
  },
];

export default function TrainingScreen() {
  const [expandedId, setExpandedId] = useState(null);

  const completedCount = MODULES.filter(m => m.progress === 100).length;
  const inProgressCount = MODULES.filter(m => m.progress > 0 && m.progress < 100).length;
  const overallProgress = Math.round(MODULES.reduce((s, m) => s + m.progress, 0) / MODULES.length);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Dark Header */}
        <View style={styles.header}>
          <LinearGradient colors={['#262626', '#3A3A3A']} style={styles.headerGradient}>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.headerTitle}>Formation</Text>
                <Text style={styles.headerSub}>{completedCount}/{MODULES.length} modules terminés</Text>
              </View>
              <View style={styles.progressRing}>
                <LinearGradient colors={['#262626', '#000000']} style={styles.progressInner}>
                  <Text style={styles.progressText}>{overallProgress}%</Text>
                </LinearGradient>
              </View>
            </View>

            {/* Summary Strip */}
            <View style={styles.summaryStrip}>
              <View style={styles.stripItem}>
                <View style={[styles.stripDot, { backgroundColor: '#262626' }]} />
                <Text style={styles.stripValue}>{completedCount}</Text>
                <Text style={styles.stripLabel}>Terminé</Text>
              </View>
              <View style={styles.stripDivider} />
              <View style={styles.stripItem}>
                <View style={[styles.stripDot, { backgroundColor: '#F59E0B' }]} />
                <Text style={styles.stripValue}>{inProgressCount}</Text>
                <Text style={styles.stripLabel}>En cours</Text>
              </View>
              <View style={styles.stripDivider} />
              <View style={styles.stripItem}>
                <View style={[styles.stripDot, { backgroundColor: '#64748B' }]} />
                <Text style={styles.stripValue}>{MODULES.filter(m => m.progress === 0).length}</Text>
                <Text style={styles.stripLabel}>À faire</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Module List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Modules de formation</Text>
          {MODULES.map((module) => (
            <TouchableOpacity
              key={module.id}
              style={styles.moduleCard}
              onPress={() => setExpandedId(expandedId === module.id ? null : module.id)}
              activeOpacity={0.7}
            >
              <View style={styles.moduleTop}>
                <View style={[styles.moduleIcon, { backgroundColor: module.color + '12' }]}>
                  <MaterialIcons name={module.icon} size={24} color={module.color} />
                </View>
                <View style={styles.moduleInfo}>
                  <Text style={styles.moduleTitle}>{module.title}</Text>
                  <View style={styles.moduleMeta}>
                    <Ionicons name="book-outline" size={12} color="#94A3B8" />
                    <Text style={styles.moduleMetaText}>{module.lessons} leçons</Text>
                    <View style={styles.metaDot} />
                    <Ionicons name="time-outline" size={12} color="#94A3B8" />
                    <Text style={styles.moduleMetaText}>{module.duration}</Text>
                  </View>
                </View>
                <View style={styles.moduleRight}>
                  {module.progress === 100 ? (
                    <View style={styles.completedBadge}>
                      <Ionicons name="checkmark" size={14} color="#FFF" />
                    </View>
                  ) : module.progress > 0 ? (
                    <Text style={[styles.modulePercent, { color: module.color }]}>{module.progress}%</Text>
                  ) : (
                    <View style={styles.lockedBadge}>
                      <Ionicons name="lock-closed-outline" size={14} color="#94A3B8" />
                    </View>
                  )}
                </View>
              </View>

              {/* Progress Bar */}
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${module.progress}%`, backgroundColor: module.color }]} />
              </View>

              {/* Expanded */}
              {expandedId === module.id && (
                <View style={styles.expandedSection}>
                  <Text style={styles.moduleDesc}>{module.description}</Text>
                  <TouchableOpacity style={styles.moduleBtn} activeOpacity={0.8}>
                    <LinearGradient
                      colors={[module.color, module.color + 'DD']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.moduleBtnGradient}
                    >
                      <Text style={styles.moduleBtnText}>
                        {module.progress === 100 ? 'Revoir' : module.progress > 0 ? 'Continuer' : 'Commencer'}
                      </Text>
                      <MaterialIcons name="play-arrow" size={18} color="#FFF" />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EEECE5' },

  // Header
  header: { overflow: 'hidden' },
  headerGradient: { paddingTop: 20, paddingBottom: 24, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 24, fontWeight: '700', color: '#F7F5EF' },
  headerSub: { fontSize: 13, color: '#94A3B8', marginTop: 2 },

  progressRing: {
    width: 60, height: 60, borderRadius: 30,
    borderWidth: 3, borderColor: 'rgba(249, 213, 74,0.3)',
    padding: 3,
  },
  progressInner: { flex: 1, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  progressText: { fontSize: 16, fontWeight: '800', color: '#FFF' },

  // Summary strip
  summaryStrip: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  stripItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  stripDot: { width: 8, height: 8, borderRadius: 4 },
  stripValue: { fontSize: 16, fontWeight: '700', color: '#F7F5EF' },
  stripLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
  stripDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.08)' },

  // Section
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#262626', marginBottom: 14 },

  // Module Card
  moduleCard: {
    backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: '#EFEDE6',
  },
  moduleTop: { flexDirection: 'row', alignItems: 'center' },
  moduleIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  moduleInfo: { flex: 1, marginLeft: 12 },
  moduleTitle: { fontSize: 15, fontWeight: '600', color: '#262626' },
  moduleMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 4 },
  moduleMetaText: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  metaDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#CBD5E1', marginHorizontal: 4 },
  moduleRight: { marginLeft: 8 },

  completedBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#262626', alignItems: 'center', justifyContent: 'center',
  },
  lockedBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#EFEDE6', alignItems: 'center', justifyContent: 'center',
  },
  modulePercent: { fontSize: 14, fontWeight: '700' },

  progressBarBg: { height: 4, backgroundColor: '#EFEDE6', borderRadius: 2, marginTop: 14, overflow: 'hidden' },
  progressBarFill: { height: 4, borderRadius: 2 },

  expandedSection: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#EFEDE6' },
  moduleDesc: { fontSize: 13, color: '#64748B', lineHeight: 20, marginBottom: 14 },
  moduleBtn: { borderRadius: 12, overflow: 'hidden' },
  moduleBtnGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 12, gap: 6,
  },
  moduleBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
});
