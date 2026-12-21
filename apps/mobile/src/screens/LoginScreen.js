import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
  Alert, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../theme';

const validateEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [focused, setFocused] = useState(null);
  const { login, isLoading, user, isAuthenticated } = useAuth();
  const navigation = useNavigation();

  useEffect(() => {
    if (isAuthenticated && user) navigation.replace('MainTabs');
  }, [isAuthenticated, user, navigation]);

  // Only the email is remembered. The Supabase session keeps the agent signed in,
  // so the password never needs to be stored on the phone.
  useEffect(() => {
    (async () => {
      try {
        await AsyncStorage.removeItem('password');
        const savedEmail = await AsyncStorage.getItem('email');
        if (savedEmail) { setEmail(savedEmail); setRememberMe(true); }
      } catch {}
    })();
  }, []);

  const emailInvalid = email.length > 0 && !validateEmail(email.trim());
  const canSubmit = !isLoading && validateEmail(email.trim()) && password.length > 0;

  const handleLogin = async () => {
    if (!canSubmit) {
      Alert.alert('Champs incomplets', 'Entrez votre email et votre mot de passe.');
      return;
    }
    try {
      await login(email.trim(), password);
      if (rememberMe) await AsyncStorage.setItem('email', email.trim());
      else await AsyncStorage.removeItem('email');
    } catch (error) {
      const msg = String(error?.message || '');
      Alert.alert(
        'Connexion impossible',
        /invalid|incorrect/i.test(msg) ? 'Email ou mot de passe incorrect.' : msg || 'Vérifiez votre connexion et réessayez.'
      );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <LinearGradient
        colors={[COLORS.bgTop, COLORS.bg, COLORS.bgBottom]}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={styles.topRow}>
              <View style={styles.logoPill}><Text style={styles.logoText}>Nova</Text></View>
              <TouchableOpacity style={styles.iconBtn} onPress={() => setHelpVisible(true)} accessibilityLabel="Aide à la connexion">
                <Ionicons name="help" size={18} color={COLORS.ink} />
              </TouchableOpacity>
            </View>

            <View style={styles.hero}>
              <Text style={styles.title}>Bon retour</Text>
              <Text style={styles.subtitle}>Connectez-vous pour voir vos missions et vos dons du jour.</Text>
            </View>

            <View style={styles.pills}>
              <View style={[styles.pill, { backgroundColor: COLORS.ink }]} />
              <View style={[styles.pill, { backgroundColor: COLORS.yellow, flex: 1.4 }]} />
              <View style={[styles.pill, styles.pillOutline]} />
            </View>

            <View style={styles.form}>
              <Text style={styles.label}>Adresse email</Text>
              <View style={[styles.field, focused === 'email' && styles.fieldFocus, emailInvalid && styles.fieldError]}>
                <TextInput
                  style={styles.input}
                  placeholder="vous@exemple.com"
                  placeholderTextColor={COLORS.textFaint}
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  editable={!isLoading}
                />
              </View>
              {emailInvalid && <Text style={styles.error}>Format d'email invalide</Text>}

              <Text style={[styles.label, { marginTop: 14 }]}>Mot de passe</Text>
              <View style={[styles.field, focused === 'password' && styles.fieldFocus]}>
                <TextInput
                  style={styles.input}
                  placeholder="Votre mot de passe"
                  placeholderTextColor={COLORS.textFaint}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                  secureTextEntry={!passwordVisible}
                  autoComplete="password"
                  editable={!isLoading}
                />
                <TouchableOpacity
                  onPress={() => setPasswordVisible((v) => !v)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityLabel={passwordVisible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  <Ionicons name={passwordVisible ? 'eye-off-outline' : 'eye-outline'} size={20} color={COLORS.textMuted} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.rememberRow} onPress={() => setRememberMe((v) => !v)} disabled={isLoading}>
                <View style={[styles.checkbox, rememberMe && styles.checkboxOn]}>
                  {rememberMe && <Ionicons name="checkmark" size={12} color={COLORS.ink} />}
                </View>
                <Text style={styles.rememberText}>Se souvenir de mon email</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, !canSubmit && { opacity: 0.55 }]}
                onPress={handleLogin}
                disabled={!canSubmit}
                activeOpacity={0.85}
              >
                <Text style={styles.buttonText}>{isLoading ? 'Connexion…' : 'Se connecter'}</Text>
                <View style={styles.buttonDot}>
                  {isLoading
                    ? <ActivityIndicator color={COLORS.ink} size="small" />
                    : <Ionicons name="arrow-forward" size={18} color={COLORS.ink} style={{ transform: [{ rotate: '-45deg' }] }} />}
                </View>
              </TouchableOpacity>
            </View>

            <Text style={styles.version}>Nova Collector · v2.0</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {helpVisible && (
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Aide à la connexion</Text>
            <Text style={styles.modalText}>
              Utilisez l'email et le mot de passe donnés par votre responsable.{'\n\n'}
              Vérifiez que vous avez du réseau, puis réessayez. Si cela ne marche toujours pas, contactez votre bureau.
            </Text>
            <TouchableOpacity style={styles.modalBtn} onPress={() => setHelpVisible(false)}>
              <Text style={styles.modalBtnText}>Compris</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 28 },

  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  logoPill: {
    height: 40, paddingHorizontal: 20, borderRadius: 999,
    borderWidth: 1, borderColor: 'rgba(38,38,38,0.3)', justifyContent: 'center',
  },
  logoText: { fontSize: 17, fontWeight: '300', color: COLORS.ink },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center',
  },

  hero: { marginTop: 56 },
  title: { fontSize: 46, fontWeight: '200', color: COLORS.ink, letterSpacing: -1 },
  subtitle: { fontSize: 15, color: COLORS.textMuted, marginTop: 8, lineHeight: 22, maxWidth: 300 },

  pills: { flexDirection: 'row', gap: 8, marginTop: 28 },
  pill: { flex: 1, height: 14, borderRadius: 999 },
  pillOutline: { borderWidth: 1, borderColor: 'rgba(38,38,38,0.4)' },

  form: { marginTop: 32 },
  label: { fontSize: 13, color: COLORS.textMuted, marginLeft: 18, marginBottom: 6 },
  field: {
    flexDirection: 'row', alignItems: 'center', height: 52, borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.85)', borderWidth: 1, borderColor: COLORS.line,
    paddingHorizontal: 18,
  },
  fieldFocus: { borderColor: COLORS.ink },
  fieldError: { borderColor: COLORS.danger },
  input: { flex: 1, fontSize: 15, color: COLORS.ink, paddingVertical: 0 },
  error: { color: COLORS.danger, fontSize: 12, marginTop: 6, marginLeft: 18 },

  rememberRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginLeft: 6 },
  checkbox: {
    width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: 'rgba(38,38,38,0.4)',
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  checkboxOn: { backgroundColor: COLORS.yellow, borderColor: COLORS.yellow },
  rememberText: { fontSize: 14, color: COLORS.ink },

  button: {
    marginTop: 24, height: 56, borderRadius: 999, backgroundColor: COLORS.ink,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingLeft: 24, paddingRight: 6,
  },
  buttonText: { color: COLORS.white, fontSize: 16, fontWeight: '500' },
  buttonDot: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.yellow,
    alignItems: 'center', justifyContent: 'center',
  },

  version: { textAlign: 'center', color: COLORS.textFaint, fontSize: 12, marginTop: 'auto', paddingTop: 32 },

  overlay: {
    ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(38,38,38,0.45)',
    justifyContent: 'flex-end', padding: 16,
  },
  modal: { backgroundColor: COLORS.white, borderRadius: 28, padding: 24 },
  modalTitle: { fontSize: 20, fontWeight: '500', color: COLORS.ink },
  modalText: { fontSize: 14, color: COLORS.textMuted, lineHeight: 21, marginTop: 10 },
  modalBtn: {
    marginTop: 20, height: 48, borderRadius: 999, backgroundColor: COLORS.yellow,
    alignItems: 'center', justifyContent: 'center',
  },
  modalBtnText: { fontSize: 15, fontWeight: '500', color: COLORS.ink },
});
