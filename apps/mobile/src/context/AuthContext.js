import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert, AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase';
import { stopTour, resumeTourIfNeeded } from '../services/liveTracking';
import { ensureStarted, stopWork } from '../services/workTime';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loginStartTime, setLoginStartTime] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const saveSession = async (sessionData) => {
    try {
      await AsyncStorage.setItem('userSession', JSON.stringify(sessionData));
    } catch (error) {
      console.error('Erreur sauvegarde session:', error);
    }
  };

  const getSavedSession = async () => {
    try {
      const savedSession = await AsyncStorage.getItem('userSession');
      return savedSession ? JSON.parse(savedSession) : null;
    } catch (error) {
      console.error('Erreur récupération session:', error);
      return null;
    }
  };

  const clearSession = async () => {
    try {
      await AsyncStorage.removeItem('userSession');
      await AsyncStorage.removeItem('session'); // au cas où ancien format
      setUser(null);
    } catch (error) {
      console.error('Erreur clear session:', error);
    }
  };

  const getUserName = (userData) => {
    if (!userData) return 'Utilisateur';
    if (userData.name?.trim()) return userData.name.trim();
    const firstName = userData.firstName || userData.prenom || '';
    const lastName = userData.lastName || userData.nom || '';
    const fullName = `${firstName} ${lastName}`.trim();
    if (fullName) return fullName;
    if (userData.username?.trim()) return userData.username.trim();
    if (userData.email) return userData.email.split('@')[0];
    return 'Utilisateur';
  };

  // Load the agent's profile and collector record for a Supabase Auth user.
  const loadAgentProfile = async (authUser) => {
    const { data: userData, error } = await supabase
        .from('users')
        .select('id, email, role, full_name, username, phone_number, bureau_id, profile_image')
        .eq('auth_id', authUser.id)
        .single();
    if (error || !userData) {
      throw new Error("Ce compte n'est pas encore activé. Contactez votre superviseur.");
    }
    const { data: collectorRecord } = await supabase
        .from('collectors')
        .select('*')
        .eq('user_id', userData.id)
        .maybeSingle();
    if (!collectorRecord) {
      throw new Error("Aucun profil agent n'est associé à ce compte. Contactez votre superviseur.");
    }
    return {
      id: userData.id,
      email: userData.email,
      role: userData.role,
      name: userData.full_name,
      username: userData.username,
      phone: userData.phone_number,
      bureau_id: userData.bureau_id,
      profile_image: userData.profile_image,
      collectorId: collectorRecord.id,
      collectorData: collectorRecord,
    };
  };

  // Coming back to the app: restart live sharing if Android stopped it while it was away.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active' && user?.collectorId) resumeTourIfNeeded(user.collectorId);
    });
    return () => sub.remove();
  }, [user?.collectorId]);

  useEffect(() => {
    const initializeAuth = async () => {
      setIsInitializing(true);
      try {
        // A saved profile is only valid while Supabase still holds a session.
        const { data: { session } } = await supabase.auth.getSession();
        const savedSession = await getSavedSession();
        if (!session) {
          if (savedSession) await clearSession();
        } else if (savedSession?.user) {
          setUser(savedSession.user);
          ensureStarted(savedSession.user?.collectorId).catch(() => {});
          setLoginStartTime(savedSession.loginStart || null);
        } else {
          const profile = await loadAgentProfile(session.user);
          const now = Date.now();
          await saveSession({ user: profile, loginStart: now });
          setUser(profile);
          ensureStarted(profile?.collectorId).catch(() => {});
          setLoginStartTime(now);
        }
      } catch (err) {
        console.error('Erreur init auth:', err);
        await supabase.auth.signOut();
        await clearSession();
      } finally {
        setIsInitializing(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        clearSession();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    const trimmedEmail = email.trim().toLowerCase();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      if (error || !data?.user) throw new Error('Email ou mot de passe incorrect');

      let completeUser;
      try {
        completeUser = await loadAgentProfile(data.user);
      } catch (profileErr) {
        await supabase.auth.signOut();
        throw profileErr;
      }

      const now = Date.now();
      await saveSession({ user: completeUser, loginStart: now });

      setUser(completeUser);
      ensureStarted(completeUser?.collectorId).catch(() => {});
      setLoginStartTime(now);
      console.log('Connexion réussie :', getUserName(completeUser));

      return { auth: { user: completeUser }, profile: completeUser };
    } catch (err) {
      console.error('Login error:', err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await stopTour(user?.collectorId).catch(() => {});
      await stopWork(user?.collectorId).catch(() => {});
      const now = Date.now();
      const currentUserName = getUserName(user);

      if (user && loginStartTime) {
        const durationMs = now - loginStartTime;
        const totalSeconds = Math.floor(durationMs / 1000);
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        const hoursUsed = h + m / 60 + s / 3600;

        const { data: collector, error } = await supabase
            .from('collectors')
            .select('hours_served')
            .eq('id', user.collectorId)
            .single();

        const currentHours = collector?.hours_served != null ? collector.hours_served : 0;
        const updated = currentHours + hoursUsed;

        const { error: updateError } = await supabase
            .from('collectors')
            .update({ hours_served: updated })
            .eq('id', user.collectorId);

        if (updateError) {
          console.error('Erreur update hours_served:', updateError);
        } else {
          console.log(`⏱️ Session : ${h}h ${m}m ${s}s → Total: ${updated.toFixed(2)}h`);
        }
      }

      setLoginStartTime(null);
      await clearSession();
      const { error } = await supabase.auth.signOut();
      if (error) console.error('Supabase signOut:', error);

      console.log('Déconnexion réussie pour :', currentUserName);
    } catch (err) {
      console.error('Logout error:', err);
      await clearSession();
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email) => {
    try {
      setIsLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'your-app://reset-password',
      });
      if (error) throw error;
      Alert.alert('Email envoyé', 'Vérifie ta boîte mail.');
    } catch (err) {
      console.error('Reset error:', err);
      Alert.alert('Erreur', 'Échec envoi email');
    } finally {
      setIsLoading(false);
    }
  };

  const updateCollectorData = async (updates) => {
    if (!user) return;
    try {
      const { data, error } = await supabase
          .from('collectors')
          .update(updates)
          .eq('id', user.collectorId)
          .select()
          .single();

      if (error) throw error;

      const updatedUser = {
        ...user,
        collectorData: { ...user.collectorData, ...data }
      };

      setUser(updatedUser);
      await saveSession({ user: updatedUser, loginStart: loginStartTime });

      return data;
    } catch (err) {
      console.error('Update collector:', err);
      throw err;
    }
  };

  const updateUserProfile = async (updates) => {
    if (!user) return;
    try {
      const { data, error } = await supabase
          .from('users')
          .update(updates)
          .eq('id', user.id)
          .select()
          .single();

      if (error) throw error;

      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      await saveSession({ user: updatedUser, loginStart: loginStartTime });

      return updatedUser;
    } catch (err) {
      console.error('Update profile:', err);
      throw err;
    }
  };

  const userName = getUserName(user);

  return (
      <AuthContext.Provider
          value={{
            user,
            isLoading,
            isInitializing,
            login,
            logout,
            resetPassword,
            updateCollectorData,
            updateUserProfile,
            clearSession,
            getUserName,
            isAuthenticated: !!user,
            userName,
            userEmail: user?.email,
            userRole: user?.role,
            userFirstName: user?.firstName || user?.prenom,
            userLastName: user?.lastName || user?.nom,
            userFullName: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : userName,
          }}
      >
        {children}
      </AuthContext.Provider>
  );
};
