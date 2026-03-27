import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, StyleSheet, Alert, ActivityIndicator, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';
import * as FileSystem from 'expo-file-system';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import 'react-native-url-polyfill/auto';

const { width } = Dimensions.get('window');

export default function EditProfileScreen() {
    const { user, logout } = useAuth();
    const navigation = useNavigation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [profileImage, setProfileImage] = useState('');
    const [localImageUri, setLocalImageUri] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) fetchUserProfile();
    }, [user]);

    async function fetchUserProfile() {
        setLoading(true);
        const { data, error } = await supabase.from('users').select('email, profile_image').eq('id', user.id).single();
        if (error) {
            console.error(error);
            Alert.alert("Erreur", "Impossible de charger les données");
        } else {
            setEmail(data.email || '');
            setProfileImage(data.profile_image || '');
        }
        setLoading(false);
    }

    async function handleSave() {
        setLoading(true);
        try {
            let base64Image = profileImage;
            if (localImageUri) {
                const base64 = await FileSystem.readAsStringAsync(localImageUri, { encoding: FileSystem.EncodingType.Base64 });
                base64Image = `data:image/jpeg;base64,${base64}`;
            }

            const { error: updateError } = await supabase
                .from('users')
                .update({ profile_image: base64Image })
                .eq('id', user.id);
            if (updateError) throw updateError;

            const { data: sessionData } = await supabase.auth.getSession();
            if (!sessionData?.session) {
                Alert.alert("Session expirée", "Merci de vous reconnecter.");
                navigation.replace('Login');
                return;
            }

            if (email !== user.email) {
                const { error: emailError } = await supabase.auth.updateUser({ email });
                if (emailError) throw emailError;
            }

            if (password) {
                const { error: passwordError } = await supabase.auth.updateUser({ password });
                if (passwordError) throw passwordError;
            }

            Alert.alert("Succès", "Profil mis à jour !", [
                { text: "OK", onPress: () => navigation.replace('Login') }
            ]);
            setLocalImageUri(null);
        } catch (err) {
            console.error(err);
            Alert.alert("Erreur", err.message || "Échec de la mise à jour.");
        } finally {
            setLoading(false);
        }
    }

    async function pickImage() {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permissionResult.granted) {
            Alert.alert("Permission requise", "Accès à la galerie refusé.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.7,
            allowsEditing: true
        });

        if (!result.canceled) {
            const selectedUri = result.assets[0].uri;
            setLocalImageUri(selectedUri);
            setProfileImage(selectedUri);
        }
    }

    function getDisplayImage() {
        if (localImageUri) return { uri: localImageUri };
        if (profileImage?.startsWith('data:image')) return { uri: profileImage };
        if (profileImage) return { uri: profileImage };
        return null;
    }

    const getInitials = () => {
        if (!user?.full_name) return 'U';
        return user.full_name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingWrap}>
                    <ActivityIndicator size="large" color="#10B981" />
                </View>
            </SafeAreaView>
        );
    }

    const imgSource = getDisplayImage();

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Avatar */}
                <TouchableOpacity onPress={pickImage} style={styles.avatarSection}>
                    {imgSource ? (
                        <Image source={imgSource} style={styles.avatar} />
                    ) : (
                        <LinearGradient colors={['#10B981', '#059669']} style={styles.avatarFallback}>
                            <Text style={styles.avatarInitials}>{getInitials()}</Text>
                        </LinearGradient>
                    )}
                    <View style={styles.cameraBtn}>
                        <Ionicons name="camera" size={16} color="#FFF" />
                    </View>
                </TouchableOpacity>

                {/* Form */}
                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Email</Text>
                        <View style={styles.inputWrap}>
                            <Ionicons name="mail-outline" size={18} color="#64748B" />
                            <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#94A3B8" placeholder="votre@email.com" />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Nouveau mot de passe</Text>
                        <View style={styles.inputWrap}>
                            <Ionicons name="lock-closed-outline" size={18} color="#64748B" />
                            <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor="#94A3B8" placeholder="Laisser vide pour ne pas changer" />
                        </View>
                    </View>

                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
                        <LinearGradient colors={['#10B981', '#059669']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveBtnGradient}>
                            <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                            <Text style={styles.saveBtnText}>Enregistrer</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                        <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                        <Text style={styles.logoutText}>Se déconnecter</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    loadingWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    scrollContent: { paddingBottom: 40 },

    // Avatar
    avatarSection: { alignItems: 'center', marginTop: 32, marginBottom: 32, position: 'relative' },
    avatar: { width: 110, height: 110, borderRadius: 32, borderWidth: 3, borderColor: '#10B981' },
    avatarFallback: { width: 110, height: 110, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
    avatarInitials: { fontSize: 36, fontWeight: '700', color: '#FFF' },
    cameraBtn: {
        position: 'absolute', bottom: 0, right: width / 2 - 75,
        width: 34, height: 34, borderRadius: 12,
        backgroundColor: '#0F172A', alignItems: 'center', justifyContent: 'center',
        borderWidth: 3, borderColor: '#F8FAFC',
    },

    // Form
    form: { paddingHorizontal: 24 },
    inputGroup: { marginBottom: 20 },
    label: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 8, marginLeft: 2 },
    inputWrap: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E2E8F0',
        borderRadius: 14, paddingHorizontal: 14, height: 52,
    },
    input: { flex: 1, fontSize: 15, color: '#0F172A' },

    saveBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 8 },
    saveBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 52, gap: 8 },
    saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },

    logoutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        marginTop: 20, paddingVertical: 14, borderRadius: 14,
        backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FEE2E2',
    },
    logoutText: { color: '#EF4444', fontWeight: '600', fontSize: 15 },
});
