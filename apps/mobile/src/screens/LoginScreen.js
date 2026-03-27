import React, { useState, useEffect } from 'react';
import {
  View, Text, Image, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
  Alert, Dimensions, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { login, isLoading, user, userName, isAuthenticated } = useAuth();
  const navigation = useNavigation();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigation.replace('MainTabs');
    }
  }, [isAuthenticated, user, userName, navigation]);

  useEffect(() => {
    const loadSavedCredentials = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem('email');
        const savedPassword = await AsyncStorage.getItem('password');
        if (savedEmail && savedPassword) {
          setEmail(savedEmail);
          setPassword(savedPassword);
          setRememberMe(true);
        }
      } catch (error) {
        console.log("Erreur chargement credentials:", error);
      }
    };
    loadSavedCredentials();
  }, []);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleLogin = async () => {
    if (!email.trim() || !validateEmail(email.trim()) || !password) {
      Alert.alert('Erreur', 'Veuillez remplir correctement les champs');
      return;
    }
    try {
      const result = await login(email.trim(), password);
      if (rememberMe) {
        await AsyncStorage.setItem('email', email.trim());
        await AsyncStorage.setItem('password', password);
      } else {
        await AsyncStorage.removeItem('email');
        await AsyncStorage.removeItem('password');
      }
    } catch (error) {
      console.error('Erreur connexion:', error);
      let errorMessage = 'Erreur lors de la connexion';
      if (error.message.includes('incorrect')) errorMessage = 'Email ou mot de passe incorrect';
      Alert.alert('Connexion échouée', errorMessage);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Dark background with gradient */}
      <LinearGradient
        colors={['#0F172A', '#1E293B', '#0F172A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative circles */}
      <View style={[styles.decorCircle, { top: -60, right: -40, width: 200, height: 200, backgroundColor: 'rgba(16,185,129,0.06)' }]} />
      <View style={[styles.decorCircle, { top: 120, left: -80, width: 160, height: 160, backgroundColor: 'rgba(16,185,129,0.04)' }]} />
      <View style={[styles.decorCircle, { bottom: 80, right: -60, width: 240, height: 240, backgroundColor: 'rgba(16,185,129,0.03)' }]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Logo & Welcome */}
          <View style={styles.logoSection}>
            <View style={styles.logoWrap}>
              <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
            </View>
            <Text style={styles.welcomeText}>Bon retour</Text>
            <Text style={styles.subtitleText}>Connectez-vous pour accéder à votre espace</Text>
          </View>

          {/* Login Card */}
          <View style={styles.card}>
            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <View style={[styles.inputContainer, !validateEmail(email) && email.length > 0 && styles.inputError]}>
                <Ionicons name="mail-outline" size={18} color={!validateEmail(email) && email.length > 0 ? "#EF4444" : "#64748B"} />
                <TextInput
                  style={styles.input}
                  placeholder="votre@email.com"
                  placeholderTextColor="#475569"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  editable={!isLoading}
                />
              </View>
              {!validateEmail(email) && email.length > 0 && (
                <Text style={styles.errorText}>Format d'email invalide</Text>
              )}
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mot de passe</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={18} color="#64748B" />
                <TextInput
                  style={styles.input}
                  placeholder="Entrez votre mot de passe"
                  placeholderTextColor="#475569"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!passwordVisible}
                  autoComplete="password"
                  editable={!isLoading}
                />
                <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Ionicons name={passwordVisible ? "eye-off-outline" : "eye-outline"} size={20} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Remember Me */}
            <TouchableOpacity style={styles.rememberRow} onPress={() => setRememberMe(!rememberMe)} disabled={isLoading}>
              <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                {rememberMe && <Ionicons name="checkmark" size={12} color="#FFF" />}
              </View>
              <Text style={styles.rememberText}>Se souvenir de moi</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginButton, (isLoading || !email.trim() || !password || !validateEmail(email.trim())) && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={isLoading || !email.trim() || !password || !validateEmail(email.trim())}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#10B981', '#059669']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.loginGradient}
              >
                {isLoading ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator color="white" size="small" />
                    <Text style={styles.buttonText}>Connexion...</Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.buttonText}>Se connecter</Text>
                    <Ionicons name="arrow-forward" size={20} color="#FFF" />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Help Link */}
          <TouchableOpacity style={styles.helpBtn} onPress={() => setHelpVisible(true)} disabled={isLoading}>
            <Ionicons name="help-circle-outline" size={18} color="#64748B" />
            <Text style={styles.helpText}>Besoin d'aide ?</Text>
          </TouchableOpacity>

          {/* Version */}
          <Text style={styles.versionText}>AZIRM Collector v2.0</Text>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Help Modal */}
      {helpVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIconWrap}>
              <Ionicons name="help-circle" size={40} color="#10B981" />
            </View>
            <Text style={styles.modalTitle}>Aide à la connexion</Text>
            <Text style={styles.modalText}>
              Si vous rencontrez des difficultés :{"\n\n"}
              {"\u2022"} Vérifiez votre email et mot de passe{"\n"}
              {"\u2022"} Assurez-vous d'avoir une connexion internet{"\n"}
              {"\u2022"} Contactez le support si le problème persiste
            </Text>
            <TouchableOpacity style={styles.modalBtn} onPress={() => setHelpVisible(false)}>
              <Text style={styles.modalBtnText}>Compris</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },

  decorCircle: { position: 'absolute', borderRadius: 999 },

  // Logo
  logoSection: { alignItems: 'center', marginBottom: 32 },
  logoWrap: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  logo: { width: 60, height: 60 },
  welcomeText: { fontSize: 28, fontWeight: '800', color: '#F8FAFC', letterSpacing: -0.5 },
  subtitleText: { fontSize: 14, color: '#94A3B8', textAlign: 'center', marginTop: 6, lineHeight: 20 },

  // Card
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },

  // Inputs
  inputGroup: { marginBottom: 18 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#CBD5E1', marginBottom: 8, marginLeft: 2 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.6)', borderWidth: 1.5, borderColor: 'rgba(100, 116, 139, 0.3)',
    borderRadius: 14, paddingHorizontal: 14, height: 52, gap: 10,
  },
  inputError: { borderColor: '#EF4444' },
  input: { flex: 1, color: '#F1F5F9', fontSize: 15 },
  errorText: { color: '#EF4444', fontSize: 11, marginTop: 6, marginLeft: 4 },

  // Remember me
  rememberRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 24, marginTop: 4 },
  checkbox: {
    width: 20, height: 20, borderRadius: 6,
    borderWidth: 1.5, borderColor: '#475569',
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  checkboxChecked: { backgroundColor: '#10B981', borderColor: '#10B981' },
  rememberText: { color: '#94A3B8', fontSize: 13 },

  // Button
  loginButton: { borderRadius: 14, overflow: 'hidden' },
  loginGradient: {
    height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },

  // Help
  helpBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 24 },
  helpText: { color: '#64748B', fontSize: 13, fontWeight: '500' },
  versionText: { textAlign: 'center', color: '#334155', fontSize: 11, marginTop: 20, fontWeight: '500' },

  // Modal
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', zIndex: 999,
  },
  modalContent: {
    backgroundColor: '#1E293B', borderRadius: 24, padding: 28, width: '85%',
    alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
  },
  modalIconWrap: {
    width: 64, height: 64, borderRadius: 20,
    backgroundColor: 'rgba(16,185,129,0.12)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#F1F5F9', marginBottom: 12 },
  modalText: { fontSize: 14, color: '#94A3B8', lineHeight: 22, marginBottom: 20 },
  modalBtn: {
    backgroundColor: '#10B981', paddingVertical: 12, paddingHorizontal: 32, borderRadius: 12,
  },
  modalBtnText: { color: '#FFF', fontSize: 15, fontWeight: '600' },
});

export default LoginScreen;
