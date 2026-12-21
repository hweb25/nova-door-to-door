import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View, Text, Alert, StyleSheet, ActivityIndicator, TouchableOpacity,
  Dimensions, Linking, Modal, Animated, ScrollView, TextInput,
  FlatList, KeyboardAvoidingView, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { supabase } from '../supabase';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SHADOWS, RADIUS } from '../theme';
import {
  processStripePayment, processTapToPay, processCashPayment,
  processTransferPayment, calculateCommission, formatCurrency,
  PAYMENT_METHODS, PAYMENT_LABELS
} from '../services/stripe';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const VISIT_STATUSES = [
  { key: 'accepté', label: 'Accepté', icon: 'checkmark-circle', color: COLORS.success, desc: 'Le donateur a accepté' },
  { key: 'refusé', label: 'Refusé', icon: 'close-circle', color: COLORS.danger, desc: 'Le donateur a refusé' },
  { key: 'absent', label: 'Absent', icon: 'time', color: COLORS.warning, desc: 'Personne au domicile' },
  { key: 'reporté', label: 'Reporté', icon: 'calendar', color: COLORS.info, desc: 'Visite reportée' },
];

const FILTER_OPTIONS = [
  { key: null, label: 'Tout', icon: 'apps', color: COLORS.textSecondary },
  { key: 'non visité', label: 'À visiter', icon: 'location', color: COLORS.info },
  { key: 'accepté', label: 'Accepté', icon: 'checkmark-circle', color: COLORS.success },
  { key: 'refusé', label: 'Refusé', icon: 'close-circle', color: COLORS.danger },
  { key: 'absent', label: 'Absent', icon: 'time', color: COLORS.warning },
];

export default function RouteScreen() {
  const { user, userName, logout } = useAuth();
  const [missions, setMissions] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [selectedMission, setSelectedMission] = useState(null);
  const [filteredStatus, setFilteredStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [collectorId, setCollectorId] = useState(null);
  const [todaysCommissions, setTodaysCommissions] = useState(0);
  const [todaysDonations, setTodaysDonations] = useState(0);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showFreeDonation, setShowFreeDonation] = useState(false);
  const [showListView, setShowListView] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Visit recording state
  const [visitStatus, setVisitStatus] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [donationAmount, setDonationAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [visitNotes, setVisitNotes] = useState('');
  const [visitStep, setVisitStep] = useState(1);

  // Card input state
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [cardHolder, setCardHolder] = useState('');

  // Tap to Pay state
  const [tapToPayActive, setTapToPayActive] = useState(false);
  const [tapToPaySuccess, setTapToPaySuccess] = useState(false);
  const tapPulseAnim = useRef(new Animated.Value(1)).current;

  // Follow me mode (like Google Maps)
  const [followMode, setFollowMode] = useState(false);
  const [userHeading, setUserHeading] = useState(0);
  const headingAnim = useRef(new Animated.Value(0)).current;
  const locationPulseAnim = useRef(new Animated.Value(0)).current;

  const mapRef = useRef(null);
  const hasCentered = useRef(false);
  const watchRef = useRef(null);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const collectorIdRef = useRef(null);
  const loadedUserId = useRef(null);

  // Use user.id as dependency instead of user object (avoids re-renders from reference changes)
  const userId = user?.id;

  useEffect(() => {
    if (userId && userId !== loadedUserId.current) {
      loadedUserId.current = userId;
      hasCentered.current = false;
      loadData();
      requestLocation();
    }
    return () => { if (watchRef.current) watchRef.current.remove(); };
  }, [userId]);

  const loadData = async () => {
    if (missions.length === 0) setLoading(true);
    await Promise.all([fetchCollectorId(), fetchMissions(), fetchTodaysStats()]);
    setLoading(false);
  };

  const fetchCollectorId = async () => {
    const { data } = await supabase.from('collectors').select('id').eq('user_id', userId).single();
    if (data) {
      setCollectorId(data.id);
      collectorIdRef.current = data.id;
    }
  };

  const fetchMissions = async () => {
    // Load addresses assigned to this collector
    const { data, error } = await supabase
      .from('donor_addresses')
      .select('*')
      .eq('collector_id', user?.collectorId ?? -1)
      .order('id', { ascending: true });

    if (!error && data && data.length > 0) {
      setMissions(data);
    } else if (!error && data && data.length === 0) {
      // Genuinely no addresses assigned — try fallback
      const { data: all } = await supabase.from('donor_addresses').select('*');
      if (all && all.length > 0) setMissions(all);
    }
    // On error, keep existing missions (don't clear them)
  };

  const fetchTodaysStats = async () => {
    const { data: col } = await supabase.from('collectors').select('id').eq('user_id', userId).single();
    if (!col) return;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const { data: donations } = await supabase
      .from('donations')
      .select('amount')
      .eq('collector_id', col.id)
      .eq('status', 'completed')
      .gte('created_at', startOfDay.toISOString());

    if (donations) {
      const total = donations.reduce((s, d) => s + (d.amount || 0), 0);
      setTodaysDonations(donations.length);
      setTodaysCommissions(total * 0.35);
    }
  };

  // Start location pulse animation
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(locationPulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(locationPulseAnim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  // Follow mode: auto-center map on user
  useEffect(() => {
    if (followMode && userLocation && mapRef.current) {
      mapRef.current.animateCamera({
        center: { latitude: userLocation.latitude, longitude: userLocation.longitude },
        heading: userHeading,
        pitch: 45,
        zoom: 18,
      }, { duration: 500 });
    }
  }, [userLocation, followMode, userHeading]);

  const requestLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission requise', 'La localisation est nécessaire pour les missions.');
      return;
    }
    // High-frequency position tracking for smooth movement
    const sub = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 2 },
      ({ coords }) => {
        setUserLocation(coords);
        if (coords.heading && coords.heading >= 0) {
          setUserHeading(coords.heading);
          Animated.timing(headingAnim, { toValue: coords.heading, duration: 300, useNativeDriver: true }).start();
        }
        // Save to DB every 10 seconds (throttle)
        const cId = collectorIdRef.current;
        if (cId) {
          const now = Date.now();
          if (!requestLocation._lastSave || now - requestLocation._lastSave > 10000) {
            requestLocation._lastSave = now;
            supabase.from('collector_locations').insert([{
              collector_id: cId,
              latitude: String(coords.latitude),
              longitude: String(coords.longitude),
              status: 'active',
              timestamp: new Date().toISOString(),
            }]).then(() => {});
          }
        }
      }
    );
    watchRef.current = sub;
  };

  // Center map on missions
  useEffect(() => {
    if (!hasCentered.current && missions.length > 0 && mapRef.current) {
      const lats = missions.map(m => parseFloat(m.location_lat));
      const lngs = missions.map(m => parseFloat(m.location_lng));
      const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
      const midLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
      const dLat = Math.max((Math.max(...lats) - Math.min(...lats)) * 1.5, 0.015);
      const dLng = Math.max((Math.max(...lngs) - Math.min(...lngs)) * 1.5, 0.015);

      mapRef.current.animateToRegion({ latitude: midLat, longitude: midLng, latitudeDelta: dLat, longitudeDelta: dLng }, 1000);
      hasCentered.current = true;
    }
  }, [missions]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepté': return COLORS.success;
      case 'refusé': return COLORS.danger;
      case 'absent': return COLORS.warning;
      case 'reporté': return COLORS.info;
      default: return COLORS.textMuted;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'accepté': return 'checkmark-circle';
      case 'refusé': return 'close-circle';
      case 'absent': return 'time';
      case 'reporté': return 'calendar';
      default: return 'location';
    }
  };

  const getDistance = (mission) => {
    if (!userLocation || !mission.location_lat) return null;
    const d = haversineDistance(userLocation.latitude, userLocation.longitude,
      parseFloat(mission.location_lat), parseFloat(mission.location_lng));
    return d < 1000 ? `${Math.round(d)}m` : `${(d / 1000).toFixed(1)}km`;
  };

  const filteredMissions = missions.filter(m => !filteredStatus || m.status === filteredStatus);

  // Sort by distance from user
  const sortedMissions = [...filteredMissions].sort((a, b) => {
    if (!userLocation) return 0;
    const dA = haversineDistance(userLocation.latitude, userLocation.longitude,
      parseFloat(a.location_lat), parseFloat(a.location_lng));
    const dB = haversineDistance(userLocation.latitude, userLocation.longitude,
      parseFloat(b.location_lat), parseFloat(b.location_lng));
    return dA - dB;
  });

  const stats = {
    total: missions.length,
    visited: missions.filter(m => m.status === 'accepté').length,
    refused: missions.filter(m => m.status === 'refusé').length,
    absent: missions.filter(m => m.status === 'absent').length,
    pending: missions.filter(m => m.status === 'non visité' || !m.status).length,
  };

  // --- Mission selection ---
  const selectMission = (mission) => {
    setSelectedMission(mission);
    setShowBottomSheet(true);
    Animated.spring(slideAnim, { toValue: 1, useNativeDriver: true }).start();

    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: parseFloat(mission.location_lat),
        longitude: parseFloat(mission.location_lng),
        latitudeDelta: 0.003,
        longitudeDelta: 0.003,
      }, 500);
    }
  };

  const closeBottomSheet = () => {
    Animated.timing(slideAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setShowBottomSheet(false);
      setSelectedMission(null);
    });
  };

  // --- Navigate to address ---
  const navigateToMission = (mission) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${mission.location_lat},${mission.location_lng}&travelmode=walking`;
    Linking.openURL(url);
  };

  // Card number formatting (4444 5555 6666 7777)
  const formatCardNumber = (text) => {
    const cleaned = text.replace(/\D/g, '').substring(0, 16);
    const groups = cleaned.match(/.{1,4}/g);
    return groups ? groups.join(' ') : cleaned;
  };

  // Expiry formatting (MM/YY)
  const formatExpiry = (text) => {
    const cleaned = text.replace(/\D/g, '').substring(0, 4);
    if (cleaned.length >= 3) return cleaned.substring(0, 2) + '/' + cleaned.substring(2);
    return cleaned;
  };

  // Start Tap to Pay NFC animation
  const startTapToPay = () => {
    setTapToPayActive(true);
    setTapToPaySuccess(false);
    // Pulse animation
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(tapPulseAnim, { toValue: 1.3, duration: 800, useNativeDriver: true }),
        Animated.timing(tapPulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    );
    pulse.start();
    // Simulate NFC read after 3 seconds
    setTimeout(() => {
      pulse.stop();
      tapPulseAnim.setValue(1);
      setTapToPaySuccess(true);
      // Auto-submit after showing success
      setTimeout(() => {
        setTapToPayActive(false);
        setTapToPaySuccess(false);
        submitVisit();
      }, 1500);
    }, 3000);
  };

  // --- Visit Recording ---
  const startVisitRecording = (mission) => {
    setSelectedMission(mission);
    setVisitStatus('');
    setContactName('');
    setContactEmail('');
    setDonationAmount('');
    setPaymentMethod('cash');
    setVisitNotes('');
    setVisitStep(1);
    setCardNumber('');
    setCardExpiry('');
    setCardCVV('');
    setCardHolder('');
    setTapToPayActive(false);
    setTapToPaySuccess(false);
    setShowBottomSheet(false);
    setShowVisitModal(true);
  };

  const submitVisit = async () => {
    if (!selectedMission) return;

    try {
      // Update address status
      await supabase.from('donor_addresses').update({
        status: visitStatus,
        updated_at: new Date().toISOString(),
        count: (selectedMission.count || 0) + 1,
      }).eq('id', selectedMission.id);

      // If accepted with donation, process payment directly (no card popup)
      if (visitStatus === 'accepté' && donationAmount) {
        const amount = parseFloat(donationAmount);
        if (amount > 0) {
          let result;
          switch (paymentMethod) {
            case 'card':
              result = await processStripePayment({ amount, donorName: contactName, donorEmail: contactEmail });
              break;
            case 'tap_to_pay':
              result = await processTapToPay({ amount });
              break;
            case 'transfer':
              result = await processTransferPayment({ amount, donorName: contactName });
              break;
            default:
              result = await processCashPayment({ amount, donorName: contactName });
          }

          if (result.success) {
            let currentCollectorId = collectorId;
            if (!currentCollectorId) {
              const { data: col } = await supabase.from('collectors').select('id, total_collected').eq('user_id', userId).single();
              if (col) currentCollectorId = col.id;
            }
            if (currentCollectorId) {
              await supabase.from('donations').insert([{
                address_id: selectedMission?.id || null,
                donor_name: contactName.trim() || null,
                donor_email: contactEmail.trim() || null,
                amount,
                payment_method: PAYMENT_LABELS[paymentMethod]?.label || paymentMethod,
                status: result.status === 'pending' ? 'pending' : 'completed',
                collector_id: currentCollectorId,
                location_lat: userLocation?.latitude || null,
                location_lng: userLocation?.longitude || null,
                created_at: new Date().toISOString(),
              }]);
              const { data: colData } = await supabase.from('collectors').select('total_collected').eq('id', currentCollectorId).single();
              if (colData) {
                await supabase.from('collectors').update({
                  total_collected: (colData.total_collected || 0) + amount,
                }).eq('id', currentCollectorId);
              }
            }

            setShowVisitModal(false);
            await fetchMissions();
            await fetchTodaysStats();
            Alert.alert(
              'Donation enregistrée',
              `${formatCurrency(amount)} reçu par ${PAYMENT_LABELS[paymentMethod]?.label}\nCommission: ${formatCurrency(calculateCommission(amount))}`,
            );
            return;
          }
        }
      }

      // Close and refresh
      setShowVisitModal(false);
      await fetchMissions();
      await fetchTodaysStats();
      Alert.alert('Visite enregistrée', 'La visite a été enregistrée avec succès.');
    } catch (err) {
      Alert.alert('Erreur', err.message || 'Impossible d\'enregistrer la visite.');
    }
  };

  // --- Payment Processing ---
  const processPayment = async () => {
    const amount = parseFloat(donationAmount);
    if (!amount || amount <= 0) {
      Alert.alert('Erreur', 'Montant invalide.');
      return;
    }

    setPaymentProcessing(true);

    try {
      let result;
      switch (paymentMethod) {
        case 'card':
          result = await processStripePayment({ amount, donorName: contactName, donorEmail: contactEmail });
          break;
        case 'tap_to_pay':
          result = await processTapToPay({ amount });
          break;
        case 'transfer':
          result = await processTransferPayment({ amount, donorName: contactName });
          break;
        default:
          result = await processCashPayment({ amount, donorName: contactName });
      }

      if (result.success) {
        // Save donation to DB
        let currentCollectorId = collectorId;
        if (!currentCollectorId) {
          const { data: col } = await supabase.from('collectors').select('id, total_collected').eq('user_id', user.id).single();
          if (col) currentCollectorId = col.id;
        }

        if (currentCollectorId) {
          await supabase.from('donations').insert([{
            address_id: selectedMission?.id || null,
            donor_name: contactName.trim() || null,
            donor_email: contactEmail.trim() || null,
            amount,
            payment_method: PAYMENT_LABELS[paymentMethod]?.label || paymentMethod,
            status: result.status === 'pending' ? 'pending' : 'completed',
            collector_id: currentCollectorId,
            location_lat: userLocation?.latitude || null,
            location_lng: userLocation?.longitude || null,
            created_at: new Date().toISOString(),
          }]);

          // Update collector totals
          const { data: colData } = await supabase.from('collectors').select('total_collected').eq('id', currentCollectorId).single();
          if (colData) {
            await supabase.from('collectors').update({
              total_collected: (colData.total_collected || 0) + amount,
            }).eq('id', currentCollectorId);
          }
        }

        setShowPaymentModal(false);
        await fetchMissions();
        await fetchTodaysStats();

        Alert.alert(
          'Paiement réussi',
          `${formatCurrency(amount)} reçu par ${PAYMENT_LABELS[paymentMethod]?.label}\nCommission: ${formatCurrency(calculateCommission(amount))}`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Échec du paiement', result.error || 'Le paiement a échoué.');
      }
    } catch (err) {
      Alert.alert('Erreur', err.message || 'Erreur lors du paiement.');
    } finally {
      setPaymentProcessing(false);
    }
  };

  // --- Free Donation ---
  const submitFreeDonation = async () => {
    const amount = parseFloat(donationAmount);
    if (!contactName || isNaN(amount) || amount <= 0) {
      Alert.alert('Erreur', 'Nom et montant valide requis.');
      return;
    }

    setPaymentProcessing(true);
    try {
      let currentCollectorId = collectorId;
      if (!currentCollectorId) {
        const { data: col } = await supabase.from('collectors').select('id').eq('user_id', user.id).single();
        if (col) currentCollectorId = col.id;
      }

      if (currentCollectorId) {
        await supabase.from('donations').insert([{
          donor_name: contactName.trim(),
          donor_email: contactEmail.trim() || null,
          amount,
          payment_method: PAYMENT_LABELS[paymentMethod]?.label || 'Espèces',
          status: 'completed',
          collector_id: currentCollectorId,
          location_lat: userLocation?.latitude || null,
          location_lng: userLocation?.longitude || null,
          created_at: new Date().toISOString(),
        }]);

        const { data: colData } = await supabase.from('collectors').select('total_collected').eq('id', currentCollectorId).single();
        if (colData) {
          await supabase.from('collectors').update({
            total_collected: (colData.total_collected || 0) + amount,
          }).eq('id', currentCollectorId);
        }
      }

      setShowFreeDonation(false);
      setContactName(''); setContactEmail(''); setDonationAmount(''); setPaymentMethod('cash');
      await fetchMissions();
      await fetchTodaysStats();
      Alert.alert('Donation enregistrée', `${formatCurrency(amount)} - Merci !`);
    } catch (err) {
      Alert.alert('Erreur', err.message);
    } finally {
      setPaymentProcessing(false);
    }
  };

  // --- Render ---
  if (loading) {
    return (
      <View style={s.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={s.loadingText}>Chargement des missions...</Text>
      </View>
    );
  }

  return (
    <View style={s.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={s.map}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={false}
        onPanDrag={() => { if (followMode) setFollowMode(false); }}
        onMapReady={() => {
          if (missions.length > 0 && mapRef.current && !hasCentered.current) {
            const lats = missions.map(m => parseFloat(m.location_lat));
            const lngs = missions.map(m => parseFloat(m.location_lng));
            mapRef.current.animateToRegion({
              latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
              longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
              latitudeDelta: Math.max((Math.max(...lats) - Math.min(...lats)) * 1.5, 0.015),
              longitudeDelta: Math.max((Math.max(...lngs) - Math.min(...lngs)) * 1.5, 0.015),
            }, 1000);
            hasCentered.current = true;
          }
        }}
      >
        {/* Custom user location marker - Google Maps style */}
        {userLocation && (
          <Marker
            coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
            anchor={{ x: 0.5, y: 0.5 }}
            flat
          >
            <View style={s.userMarkerContainer}>
              {/* Pulse ring */}
              <Animated.View style={[s.userMarkerPulse, {
                opacity: locationPulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0] }),
                transform: [{ scale: locationPulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 3] }) }],
              }]} />
              {/* Accuracy circle */}
              <View style={s.userMarkerAccuracy} />
              {/* Blue dot */}
              <View style={s.userMarkerDot}>
                <View style={s.userMarkerDotInner} />
              </View>
              {/* Heading arrow */}
              <View style={[s.userMarkerHeading, { transform: [{ rotate: `${userHeading}deg` }] }]}>
                <View style={s.userMarkerArrow} />
              </View>
            </View>
          </Marker>
        )}

        {/* Mission markers */}
        {filteredMissions.map(m => (
          <Marker
            key={m.id}
            coordinate={{ latitude: Number(m.location_lat), longitude: Number(m.location_lng) }}
            onPress={() => selectMission(m)}
          >
            <View style={[s.marker, { backgroundColor: getStatusColor(m.status) }]}>
              <Ionicons name={getStatusIcon(m.status)} size={16} color="#FFF" />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Top Stats Bar */}
      <SafeAreaView style={s.topBar} edges={['top']}>
        <View style={s.statsRow}>
          <View style={s.statPill}>
            <Ionicons name="wallet" size={14} color={COLORS.primary} />
            <Text style={s.statValue}>{formatCurrency(todaysCommissions)}</Text>
          </View>
          <View style={s.statPill}>
            <Ionicons name="gift" size={14} color={COLORS.secondary} />
            <Text style={s.statValue}>{todaysDonations} dons</Text>
          </View>
          <View style={s.statPill}>
            <Ionicons name="location" size={14} color={COLORS.accent} />
            <Text style={s.statValue}>{stats.pending} restants</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Filter Chips */}
      <View style={s.filterRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterScroll}>
          {FILTER_OPTIONS.map(f => {
            const isActive = filteredStatus === f.key;
            const count = f.key === null ? missions.length :
              missions.filter(m => m.status === f.key).length;
            return (
              <TouchableOpacity
                key={f.key || 'all'}
                style={[s.filterChip, isActive && { backgroundColor: f.color }]}
                onPress={() => setFilteredStatus(fs => fs === f.key ? null : f.key)}
              >
                <Ionicons name={f.icon} size={14} color={isActive ? '#FFF' : f.color} />
                <Text style={[s.filterText, isActive && { color: '#FFF' }]}>{f.label}</Text>
                <View style={[s.filterBadge, isActive && { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                  <Text style={[s.filterBadgeText, isActive && { color: '#FFF' }]}>{count}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Map Controls */}
      <View style={s.mapControls}>
        {/* Follow mode toggle - Google Maps style */}
        <TouchableOpacity
          style={[s.mapBtn, followMode && { backgroundColor: COLORS.primary }]}
          onPress={() => {
            if (!followMode && userLocation && mapRef.current) {
              setFollowMode(true);
              mapRef.current.animateCamera({
                center: { latitude: userLocation.latitude, longitude: userLocation.longitude },
                heading: userHeading,
                pitch: 45,
                zoom: 18,
              }, { duration: 800 });
            } else if (followMode) {
              setFollowMode(false);
              if (mapRef.current) {
                mapRef.current.animateCamera({ pitch: 0, heading: 0 }, { duration: 500 });
              }
            } else if (userLocation && mapRef.current) {
              mapRef.current.animateToRegion({
                latitude: userLocation.latitude, longitude: userLocation.longitude,
                latitudeDelta: 0.008, longitudeDelta: 0.008,
              }, 500);
            }
          }}
        >
          <Ionicons
            name={followMode ? 'navigate' : 'locate'}
            size={22}
            color={followMode ? '#FFF' : COLORS.primary}
          />
        </TouchableOpacity>
        {/* Center on all missions */}
        <TouchableOpacity style={s.mapBtn} onPress={() => {
          setFollowMode(false);
          if (missions.length > 0 && mapRef.current) {
            const lats = missions.map(m => parseFloat(m.location_lat));
            const lngs = missions.map(m => parseFloat(m.location_lng));
            mapRef.current.animateToRegion({
              latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
              longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
              latitudeDelta: Math.max((Math.max(...lats) - Math.min(...lats)) * 1.5, 0.015),
              longitudeDelta: Math.max((Math.max(...lngs) - Math.min(...lngs)) * 1.5, 0.015),
            }, 800);
          }
        }}>
          <Ionicons name="map" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={s.mapBtn} onPress={() => setShowListView(true)}>
          <Ionicons name="list" size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* FAB - Free Donation */}
      <TouchableOpacity
        style={s.fab}
        onPress={() => {
          setContactName(''); setContactEmail(''); setDonationAmount('');
          setPaymentMethod('cash'); setShowFreeDonation(true);
        }}
      >
        <LinearGradient colors={COLORS.gradientPrimary} style={s.fabGradient}>
          <Ionicons name="add" size={28} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Bottom Sheet - Mission Details */}
      {showBottomSheet && selectedMission && (
        <>
          <TouchableOpacity style={s.overlay} onPress={closeBottomSheet} activeOpacity={1} />
          <Animated.View style={[s.bottomSheet, {
            transform: [{ translateY: slideAnim.interpolate({ inputRange: [0, 1], outputRange: [400, 0] }) }],
            opacity: slideAnim,
          }]}>
            <View style={s.sheetHandle} />
            <View style={s.sheetHeader}>
              <View style={[s.sheetStatusDot, { backgroundColor: getStatusColor(selectedMission.status) }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.sheetAddress} numberOfLines={2}>{selectedMission.address}</Text>
                <Text style={s.sheetCity}>{selectedMission.ville} {selectedMission.code_postal}</Text>
              </View>
              <TouchableOpacity onPress={closeBottomSheet}>
                <Ionicons name="close-circle" size={28} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={s.sheetMeta}>
              <View style={s.sheetMetaItem}>
                <Ionicons name="flag" size={16} color={getStatusColor(selectedMission.status)} />
                <Text style={s.sheetMetaText}>{selectedMission.status || 'Non visité'}</Text>
              </View>
              {getDistance(selectedMission) && (
                <View style={s.sheetMetaItem}>
                  <Ionicons name="walk" size={16} color={COLORS.primary} />
                  <Text style={s.sheetMetaText}>{getDistance(selectedMission)}</Text>
                </View>
              )}
              {selectedMission.count > 0 && (
                <View style={s.sheetMetaItem}>
                  <Ionicons name="repeat" size={16} color={COLORS.accent} />
                  <Text style={s.sheetMetaText}>{selectedMission.count} visite(s)</Text>
                </View>
              )}
            </View>

            <View style={s.sheetActions}>
              <TouchableOpacity style={s.sheetActionBtn} onPress={() => navigateToMission(selectedMission)}>
                <LinearGradient colors={COLORS.gradientIndigo} style={s.sheetActionGradient}>
                  <Ionicons name="navigate" size={20} color="#FFF" />
                  <Text style={s.sheetActionText}>Y aller</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={s.sheetActionBtn} onPress={() => startVisitRecording(selectedMission)}>
                <LinearGradient colors={COLORS.gradientPrimary} style={s.sheetActionGradient}>
                  <Ionicons name="clipboard" size={20} color="#FFF" />
                  <Text style={s.sheetActionText}>Enregistrer</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </>
      )}

      {/* Visit Recording Modal */}
      <Modal visible={showVisitModal} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <View style={s.visitModal}>
            <View style={s.modalHeader}>
              <Text style={s.modalTitle}>Enregistrer la visite</Text>
              <TouchableOpacity onPress={() => setShowVisitModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Progress */}
            <View style={s.progressRow}>
              {(visitStatus === 'accepté' && (paymentMethod === 'card' || paymentMethod === 'tap_to_pay') ? [1, 2, 3, 4] : [1, 2, 3]).map(step => (
                <View key={step} style={[s.progressDot, visitStep >= step && { backgroundColor: COLORS.primary }]} />
              ))}
            </View>

            <ScrollView style={s.modalBody} showsVerticalScrollIndicator={false}>
              {visitStep === 1 && (
                <View>
                  <Text style={s.stepTitle}>Quel est le résultat de la visite ?</Text>
                  {VISIT_STATUSES.map(vs => (
                    <TouchableOpacity
                      key={vs.key}
                      style={[s.statusOption, visitStatus === vs.key && { borderColor: vs.color, backgroundColor: vs.color + '12' }]}
                      onPress={() => setVisitStatus(vs.key)}
                    >
                      <View style={[s.statusIconWrap, { backgroundColor: vs.color + '20' }]}>
                        <Ionicons name={vs.icon} size={22} color={vs.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[s.statusLabel, visitStatus === vs.key && { color: vs.color }]}>{vs.label}</Text>
                        <Text style={s.statusDesc}>{vs.desc}</Text>
                      </View>
                      {visitStatus === vs.key && <Ionicons name="checkmark-circle" size={22} color={vs.color} />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {visitStep === 2 && (
                <View>
                  <Text style={s.stepTitle}>Informations du donateur</Text>
                  <Text style={s.inputLabel}>Nom complet</Text>
                  <TextInput style={s.input} value={contactName} onChangeText={setContactName}
                    placeholder="Jean-Pierre Tremblay" placeholderTextColor={COLORS.textMuted} />
                  <Text style={s.inputLabel}>Email (optionnel)</Text>
                  <TextInput style={s.input} value={contactEmail} onChangeText={setContactEmail}
                    placeholder="exemple@email.com" placeholderTextColor={COLORS.textMuted} keyboardType="email-address" />
                  <Text style={s.inputLabel}>Notes (optionnel)</Text>
                  <TextInput style={[s.input, { height: 80, textAlignVertical: 'top' }]} value={visitNotes}
                    onChangeText={setVisitNotes} placeholder="Notes sur la visite..."
                    placeholderTextColor={COLORS.textMuted} multiline />
                </View>
              )}

              {visitStep === 3 && (
                <View>
                  <Text style={s.stepTitle}>Montant de la donation</Text>
                  <View style={s.amountInputWrap}>
                    <Text style={s.amountCurrency}>$</Text>
                    <TextInput style={s.amountInput} value={donationAmount} onChangeText={setDonationAmount}
                      placeholder="0.00" placeholderTextColor={COLORS.textMuted} keyboardType="decimal-pad" />
                  </View>
                  {/* Quick amounts */}
                  <View style={s.quickAmounts}>
                    {[10, 20, 50, 100].map(amt => (
                      <TouchableOpacity key={amt} style={[s.quickAmtBtn, donationAmount === String(amt) && s.quickAmtActive]}
                        onPress={() => setDonationAmount(String(amt))}>
                        <Text style={[s.quickAmtText, donationAmount === String(amt) && { color: '#FFF' }]}>${amt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={[s.inputLabel, { marginTop: 20 }]}>Mode de paiement</Text>
                  {Object.entries(PAYMENT_LABELS).map(([key, pm]) => (
                    <TouchableOpacity key={key}
                      style={[s.paymentOption, paymentMethod === key && { borderColor: pm.color, backgroundColor: pm.color + '10' }]}
                      onPress={() => setPaymentMethod(key)}>
                      <Ionicons name={pm.icon} size={22} color={pm.color} />
                      <Text style={[s.paymentLabel, paymentMethod === key && { color: pm.color, fontWeight: '700' }]}>{pm.label}</Text>
                      {paymentMethod === key && <Ionicons name="checkmark-circle" size={20} color={pm.color} />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Step 4: Card Details or Tap to Pay */}
              {visitStep === 4 && paymentMethod === 'card' && (
                <View>
                  <Text style={s.stepTitle}>Informations de la carte</Text>
                  <View style={s.cardVisual}>
                    <LinearGradient colors={['#6366F1', '#4F46E5']} style={s.cardVisualGradient}>
                      <View style={s.cardChip}>
                        <Ionicons name="hardware-chip-outline" size={28} color="#FFD700" />
                      </View>
                      <Text style={s.cardVisualNumber}>
                        {cardNumber || '•••• •••• •••• ••••'}
                      </Text>
                      <View style={s.cardVisualBottom}>
                        <View>
                          <Text style={s.cardVisualLabel}>TITULAIRE</Text>
                          <Text style={s.cardVisualValue}>{cardHolder || contactName || 'NOM PRÉNOM'}</Text>
                        </View>
                        <View>
                          <Text style={s.cardVisualLabel}>EXPIRE</Text>
                          <Text style={s.cardVisualValue}>{cardExpiry || 'MM/AA'}</Text>
                        </View>
                      </View>
                    </LinearGradient>
                  </View>

                  <Text style={s.inputLabel}>Numéro de carte</Text>
                  <TextInput
                    style={s.input}
                    value={cardNumber}
                    onChangeText={(t) => setCardNumber(formatCardNumber(t))}
                    placeholder="4242 4242 4242 4242"
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType="number-pad"
                    maxLength={19}
                  />
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.inputLabel}>Date d'expiration</Text>
                      <TextInput
                        style={s.input}
                        value={cardExpiry}
                        onChangeText={(t) => setCardExpiry(formatExpiry(t))}
                        placeholder="MM/AA"
                        placeholderTextColor={COLORS.textMuted}
                        keyboardType="number-pad"
                        maxLength={5}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.inputLabel}>CVV</Text>
                      <TextInput
                        style={s.input}
                        value={cardCVV}
                        onChangeText={(t) => setCardCVV(t.replace(/\D/g, '').substring(0, 4))}
                        placeholder="123"
                        placeholderTextColor={COLORS.textMuted}
                        keyboardType="number-pad"
                        maxLength={4}
                        secureTextEntry
                      />
                    </View>
                  </View>
                  <Text style={s.inputLabel}>Nom du titulaire</Text>
                  <TextInput
                    style={s.input}
                    value={cardHolder}
                    onChangeText={setCardHolder}
                    placeholder={contactName || 'Nom sur la carte'}
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="characters"
                  />
                  <View style={s.cardSecurityNote}>
                    <Ionicons name="shield-checkmark" size={16} color={COLORS.primary} />
                    <Text style={s.cardSecurityText}>Paiement sécurisé via Stripe</Text>
                  </View>
                </View>
              )}

              {visitStep === 4 && paymentMethod === 'tap_to_pay' && (
                <View style={{ alignItems: 'center', paddingVertical: 20 }}>
                  <Text style={s.stepTitle}>Tap to Pay</Text>
                  {!tapToPayActive && !tapToPaySuccess && (
                    <View style={{ alignItems: 'center' }}>
                      <View style={s.tapToPayCircle}>
                        <Ionicons name="phone-portrait-outline" size={48} color={COLORS.warning} />
                      </View>
                      <Text style={s.tapToPayAmount}>{formatCurrency(parseFloat(donationAmount) || 0)}</Text>
                      <Text style={s.tapToPayInstruction}>Appuyez sur le bouton ci-dessous puis{'\n'}approchez la carte du téléphone</Text>
                      <TouchableOpacity style={s.tapToPayStartBtn} onPress={startTapToPay}>
                        <LinearGradient colors={['#F59E0B', '#D97706']} style={s.tapToPayStartGradient}>
                          <Ionicons name="wifi" size={24} color="#FFF" style={{ transform: [{ rotate: '90deg' }] }} />
                          <Text style={s.tapToPayStartText}>Activer Tap to Pay</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  )}
                  {tapToPayActive && !tapToPaySuccess && (
                    <View style={{ alignItems: 'center' }}>
                      <Animated.View style={[s.tapToPayPulse, { transform: [{ scale: tapPulseAnim }] }]}>
                        <View style={s.tapToPayActiveCircle}>
                          <Ionicons name="wifi" size={56} color="#FFF" style={{ transform: [{ rotate: '90deg' }] }} />
                        </View>
                      </Animated.View>
                      <Text style={[s.tapToPayAmount, { marginTop: 24 }]}>{formatCurrency(parseFloat(donationAmount) || 0)}</Text>
                      <Text style={s.tapToPayWaiting}>En attente de la carte...{'\n'}Approchez la carte NFC du téléphone</Text>
                      <ActivityIndicator size="small" color={COLORS.warning} style={{ marginTop: 16 }} />
                    </View>
                  )}
                  {tapToPaySuccess && (
                    <View style={{ alignItems: 'center' }}>
                      <View style={s.tapToPaySuccessCircle}>
                        <Ionicons name="checkmark-circle" size={64} color="#FFF" />
                      </View>
                      <Text style={[s.tapToPayAmount, { marginTop: 16, color: COLORS.success }]}>
                        {formatCurrency(parseFloat(donationAmount) || 0)}
                      </Text>
                      <Text style={[s.tapToPayWaiting, { color: COLORS.success }]}>Paiement réussi !</Text>
                    </View>
                  )}
                </View>
              )}
            </ScrollView>

            {/* Navigation */}
            <View style={s.modalFooter}>
              {visitStep > 1 && !tapToPayActive && (
                <TouchableOpacity style={s.footerBtnSecondary} onPress={() => setVisitStep(visitStep - 1)}>
                  <Ionicons name="arrow-back" size={18} color={COLORS.textSecondary} />
                  <Text style={s.footerBtnSecondaryText}>Retour</Text>
                </TouchableOpacity>
              )}
              <View style={{ flex: 1 }} />
              {visitStep === 1 && (
                <TouchableOpacity
                  style={s.footerBtnPrimary}
                  onPress={() => {
                    if (!visitStatus) {
                      Alert.alert('Attention', 'Sélectionnez un statut.');
                      return;
                    }
                    if (visitStatus !== 'accepté') {
                      submitVisit();
                      return;
                    }
                    setVisitStep(2);
                  }}
                >
                  <Text style={s.footerBtnPrimaryText}>
                    {visitStatus !== 'accepté' ? 'Enregistrer' : 'Suivant'}
                  </Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFF" />
                </TouchableOpacity>
              )}
              {visitStep === 2 && (
                <TouchableOpacity style={s.footerBtnPrimary} onPress={() => setVisitStep(3)}>
                  <Text style={s.footerBtnPrimaryText}>Suivant</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFF" />
                </TouchableOpacity>
              )}
              {visitStep === 3 && (
                <TouchableOpacity
                  style={[s.footerBtnPrimary, { backgroundColor: COLORS.primary }]}
                  onPress={() => {
                    const amount = parseFloat(donationAmount);
                    if (!amount || amount <= 0) {
                      Alert.alert('Attention', 'Entrez un montant valide.');
                      return;
                    }
                    // Card and Tap to Pay need step 4
                    if (paymentMethod === 'card' || paymentMethod === 'tap_to_pay') {
                      setVisitStep(4);
                    } else {
                      // Cash and Transfer → confirm directly
                      submitVisit();
                    }
                  }}
                >
                  <Ionicons name={(paymentMethod === 'card' || paymentMethod === 'tap_to_pay') ? 'arrow-forward' : 'checkmark'} size={18} color="#FFF" />
                  <Text style={s.footerBtnPrimaryText}>
                    {(paymentMethod === 'card' || paymentMethod === 'tap_to_pay') ? 'Suivant' : 'Confirmer'}
                  </Text>
                </TouchableOpacity>
              )}
              {visitStep === 4 && paymentMethod === 'card' && (
                <TouchableOpacity
                  style={[s.footerBtnPrimary, { backgroundColor: COLORS.secondary }]}
                  onPress={() => {
                    if (!cardNumber || cardNumber.replace(/\s/g, '').length < 13) {
                      Alert.alert('Attention', 'Numéro de carte invalide.');
                      return;
                    }
                    if (!cardExpiry || cardExpiry.length < 5) {
                      Alert.alert('Attention', 'Date d\'expiration invalide.');
                      return;
                    }
                    if (!cardCVV || cardCVV.length < 3) {
                      Alert.alert('Attention', 'CVV invalide.');
                      return;
                    }
                    submitVisit();
                  }}
                >
                  <Ionicons name="card" size={18} color="#FFF" />
                  <Text style={s.footerBtnPrimaryText}>Payer {formatCurrency(parseFloat(donationAmount) || 0)}</Text>
                </TouchableOpacity>
              )}
              {/* Tap to Pay step 4 has its own button in the content */}
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Payment Processing Modal */}
      <Modal visible={showPaymentModal} animationType="fade" transparent>
        <View style={s.paymentOverlay}>
          <View style={s.paymentCard}>
            <LinearGradient colors={COLORS.gradientDark} style={s.paymentHeader}>
              <Text style={s.paymentTitle}>Paiement</Text>
              <Text style={s.paymentAmount}>{formatCurrency(parseFloat(donationAmount) || 0)}</Text>
              <Text style={s.paymentSub}>Commission: {formatCurrency(calculateCommission(parseFloat(donationAmount) || 0))}</Text>
            </LinearGradient>

            <View style={s.paymentBody}>
              <Text style={s.paymentMethodTitle}>Mode de paiement</Text>
              {Object.entries(PAYMENT_LABELS).map(([key, pm]) => (
                <TouchableOpacity key={key}
                  style={[s.paymentMethodBtn, paymentMethod === key && { borderColor: pm.color, backgroundColor: pm.color + '08' }]}
                  onPress={() => setPaymentMethod(key)}>
                  <View style={[s.paymentMethodIcon, { backgroundColor: pm.color + '15' }]}>
                    <Ionicons name={pm.icon} size={20} color={pm.color} />
                  </View>
                  <Text style={s.paymentMethodText}>{pm.label}</Text>
                  {paymentMethod === key && <Ionicons name="checkmark-circle" size={20} color={pm.color} />}
                </TouchableOpacity>
              ))}
            </View>

            <View style={s.paymentFooter}>
              <TouchableOpacity style={s.paymentCancel} onPress={() => setShowPaymentModal(false)}>
                <Text style={s.paymentCancelText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.paymentConfirm, paymentProcessing && { opacity: 0.6 }]}
                onPress={processPayment}
                disabled={paymentProcessing}
              >
                {paymentProcessing ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <>
                    <Ionicons name={paymentMethod === 'tap_to_pay' ? 'phone-portrait' : 'checkmark-circle'} size={20} color="#FFF" />
                    <Text style={s.paymentConfirmText}>
                      {paymentMethod === 'tap_to_pay' ? 'Tap to Pay' : 'Confirmer'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Free Donation Modal */}
      <Modal visible={showFreeDonation} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.modalOverlay}>
          <View style={s.freeDonationModal}>
            <LinearGradient colors={COLORS.gradientDark} style={s.freeDonationHeader}>
              <Text style={s.freeDonationTitle}>Donation libre</Text>
              <TouchableOpacity onPress={() => setShowFreeDonation(false)}>
                <Ionicons name="close-circle" size={28} color={COLORS.textMuted} />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView style={s.freeDonationBody} showsVerticalScrollIndicator={false}>
              <Text style={s.inputLabel}>Nom du donateur</Text>
              <TextInput style={s.input} value={contactName} onChangeText={setContactName}
                placeholder="Nom complet" placeholderTextColor={COLORS.textMuted} />
              <Text style={s.inputLabel}>Email (optionnel)</Text>
              <TextInput style={s.input} value={contactEmail} onChangeText={setContactEmail}
                placeholder="email@exemple.com" placeholderTextColor={COLORS.textMuted} keyboardType="email-address" />
              <Text style={s.inputLabel}>Montant</Text>
              <View style={s.amountInputWrap}>
                <Text style={s.amountCurrency}>$</Text>
                <TextInput style={s.amountInput} value={donationAmount} onChangeText={setDonationAmount}
                  placeholder="0.00" placeholderTextColor={COLORS.textMuted} keyboardType="decimal-pad" />
              </View>
              <View style={s.quickAmounts}>
                {[10, 20, 50, 100].map(amt => (
                  <TouchableOpacity key={amt} style={[s.quickAmtBtn, donationAmount === String(amt) && s.quickAmtActive]}
                    onPress={() => setDonationAmount(String(amt))}>
                    <Text style={[s.quickAmtText, donationAmount === String(amt) && { color: '#FFF' }]}>${amt}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[s.inputLabel, { marginTop: 16 }]}>Mode de paiement</Text>
              <View style={s.paymentGrid}>
                {Object.entries(PAYMENT_LABELS).map(([key, pm]) => (
                  <TouchableOpacity key={key}
                    style={[s.paymentGridItem, paymentMethod === key && { borderColor: pm.color, backgroundColor: pm.color + '12' }]}
                    onPress={() => setPaymentMethod(key)}>
                    <Ionicons name={pm.icon} size={24} color={pm.color} />
                    <Text style={[s.paymentGridText, paymentMethod === key && { color: pm.color }]}>{pm.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={s.freeDonationFooter}>
              <TouchableOpacity
                style={[s.freeDonationSubmit, paymentProcessing && { opacity: 0.6 }]}
                onPress={submitFreeDonation}
                disabled={paymentProcessing}
              >
                {paymentProcessing ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                    <Text style={s.freeDonationSubmitText}>Enregistrer la donation</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* List View Modal */}
      <Modal visible={showListView} animationType="slide">
        <SafeAreaView style={s.listViewContainer}>
          <View style={s.listViewHeader}>
            <Text style={s.listViewTitle}>Mes missions ({filteredMissions.length})</Text>
            <TouchableOpacity onPress={() => setShowListView(false)}>
              <Ionicons name="close" size={24} color={COLORS.textDark} />
            </TouchableOpacity>
          </View>

          {/* Mini stats */}
          <View style={s.listStats}>
            <View style={[s.listStatItem, { backgroundColor: COLORS.primaryBg }]}>
              <Text style={[s.listStatNum, { color: COLORS.primary }]}>{stats.visited}</Text>
              <Text style={s.listStatLabel}>Acceptés</Text>
            </View>
            <View style={[s.listStatItem, { backgroundColor: '#EF444410' }]}>
              <Text style={[s.listStatNum, { color: COLORS.danger }]}>{stats.refused}</Text>
              <Text style={s.listStatLabel}>Refusés</Text>
            </View>
            <View style={[s.listStatItem, { backgroundColor: '#F59E0B10' }]}>
              <Text style={[s.listStatNum, { color: COLORS.warning }]}>{stats.absent}</Text>
              <Text style={s.listStatLabel}>Absents</Text>
            </View>
            <View style={[s.listStatItem, { backgroundColor: '#3B82F610' }]}>
              <Text style={[s.listStatNum, { color: COLORS.info }]}>{stats.pending}</Text>
              <Text style={s.listStatLabel}>À visiter</Text>
            </View>
          </View>

          <FlatList
            data={sortedMissions}
            keyExtractor={item => String(item.id)}
            contentContainerStyle={{ padding: 16 }}
            renderItem={({ item }) => (
              <TouchableOpacity style={s.listItem} onPress={() => { setShowListView(false); selectMission(item); }}>
                <View style={[s.listItemDot, { backgroundColor: getStatusColor(item.status) }]}>
                  <Ionicons name={getStatusIcon(item.status)} size={14} color="#FFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.listItemAddress} numberOfLines={1}>{item.address}</Text>
                  <Text style={s.listItemCity}>{item.ville} {item.code_postal}</Text>
                </View>
                <View style={s.listItemRight}>
                  {getDistance(item) && <Text style={s.listItemDist}>{getDistance(item)}</Text>}
                  <TouchableOpacity onPress={() => navigateToMission(item)} style={s.listNavBtn}>
                    <Ionicons name="navigate" size={16} color={COLORS.secondary} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgLight },
  map: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.bgLight },
  loadingText: { marginTop: 12, color: COLORS.textMuted, fontSize: 14 },

  // Markers
  marker: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2.5, borderColor: '#FFF',
    ...SHADOWS.medium,
  },

  // Top bar
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  statsRow: {
    flexDirection: 'row', marginHorizontal: 12, marginTop: 4,
    gap: 6,
  },
  statPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 20, ...SHADOWS.small,
  },
  statValue: { fontSize: 12, fontWeight: '700', color: COLORS.textDark },

  // Filters
  filterRow: { position: 'absolute', top: 95, left: 0, right: 0, zIndex: 10 },
  filterScroll: { paddingHorizontal: 12, gap: 6 },
  filterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 10, paddingVertical: 7,
    borderRadius: 20, ...SHADOWS.small,
  },
  filterText: { fontSize: 12, fontWeight: '600', color: COLORS.textDark },
  filterBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8 },
  filterBadgeText: { fontSize: 10, fontWeight: '700', color: COLORS.textMuted },

  // Map controls
  mapControls: {
    position: 'absolute', right: 12, bottom: 160, gap: 8, zIndex: 10,
  },
  mapBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center',
    ...SHADOWS.medium,
  },

  // FAB
  fab: { position: 'absolute', right: 16, bottom: 100, zIndex: 10 },
  fabGradient: {
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    ...SHADOWS.glow(COLORS.primary),
  },

  // Overlay
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 50 },

  // Bottom sheet
  bottomSheet: {
    position: 'absolute', bottom: 90, left: 12, right: 12,
    backgroundColor: '#FFF', borderRadius: 24, padding: 20, zIndex: 100,
    ...SHADOWS.large,
  },
  sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16 },
  sheetHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  sheetStatusDot: { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
  sheetAddress: { fontSize: 16, fontWeight: '700', color: COLORS.textDark, lineHeight: 22 },
  sheetCity: { fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  sheetMeta: { flexDirection: 'row', gap: 16, marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  sheetMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sheetMetaText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  sheetActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  sheetActionBtn: { flex: 1, borderRadius: 14, overflow: 'hidden' },
  sheetActionGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14 },
  sheetActionText: { color: '#FFF', fontWeight: '700', fontSize: 15 },

  // Visit Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  visitModal: {
    backgroundColor: '#FFF', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    maxHeight: '90%', minHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textDark },
  progressRow: { flexDirection: 'row', gap: 6, paddingHorizontal: 20, marginBottom: 8 },
  progressDot: { flex: 1, height: 3, borderRadius: 2, backgroundColor: '#E2E8F0' },
  modalBody: { paddingHorizontal: 20, flex: 1 },
  stepTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textDark, marginBottom: 16, marginTop: 8 },

  // Status options
  statusOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 14, marginBottom: 8,
    borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#FAFAFA',
  },
  statusIconWrap: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  statusLabel: { fontSize: 15, fontWeight: '600', color: COLORS.textDark },
  statusDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },

  // Inputs
  inputLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 12, padding: 14, fontSize: 15, color: COLORS.textDark,
  },

  // Amount input
  amountInputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 14, paddingHorizontal: 16, marginTop: 4,
  },
  amountCurrency: { fontSize: 28, fontWeight: '800', color: COLORS.primary, marginRight: 8 },
  amountInput: { flex: 1, fontSize: 32, fontWeight: '800', color: COLORS.textDark, paddingVertical: 14 },
  quickAmounts: { flexDirection: 'row', gap: 8, marginTop: 12 },
  quickAmtBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10,
    backgroundColor: '#F1F5F9', alignItems: 'center',
  },
  quickAmtActive: { backgroundColor: COLORS.primary },
  quickAmtText: { fontSize: 14, fontWeight: '700', color: COLORS.textDark },

  // Payment options
  paymentOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 12, marginBottom: 8,
    borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#FAFAFA',
  },
  paymentLabel: { flex: 1, fontSize: 15, fontWeight: '500', color: COLORS.textDark },
  paymentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  paymentGridItem: {
    width: '48%', padding: 14, borderRadius: 12, alignItems: 'center', gap: 6,
    borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#FAFAFA',
  },
  paymentGridText: { fontSize: 12, fontWeight: '600', color: COLORS.textDark },

  // Footer buttons
  modalFooter: {
    flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 16,
    borderTopWidth: 1, borderTopColor: '#F1F5F9',
  },
  footerBtnSecondary: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, backgroundColor: '#F1F5F9',
  },
  footerBtnSecondaryText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  footerBtnPrimary: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, backgroundColor: COLORS.secondary,
  },
  footerBtnPrimaryText: { fontSize: 14, fontWeight: '700', color: '#FFF' },

  // Payment modal
  paymentOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  paymentCard: { width: '90%', backgroundColor: '#FFF', borderRadius: 24, overflow: 'hidden' },
  paymentHeader: { padding: 24, alignItems: 'center' },
  paymentTitle: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  paymentAmount: { fontSize: 36, fontWeight: '800', color: '#FFF', marginTop: 4 },
  paymentSub: { fontSize: 13, color: COLORS.primary, marginTop: 8, fontWeight: '600' },
  paymentBody: { padding: 20 },
  paymentMethodTitle: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted, marginBottom: 12 },
  paymentMethodBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 12, marginBottom: 8,
    borderWidth: 1.5, borderColor: '#E2E8F0',
  },
  paymentMethodIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  paymentMethodText: { flex: 1, fontSize: 15, fontWeight: '500', color: COLORS.textDark },
  paymentFooter: { flexDirection: 'row', padding: 20, gap: 12 },
  paymentCancel: { flex: 1, padding: 14, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center' },
  paymentCancelText: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted },
  paymentConfirm: {
    flex: 2, flexDirection: 'row', gap: 8, padding: 14, borderRadius: 12,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  paymentConfirmText: { fontSize: 15, fontWeight: '700', color: '#FFF' },

  // Free donation modal
  freeDonationModal: {
    backgroundColor: '#FFF', borderTopLeftRadius: 28, borderTopRightRadius: 28,
    maxHeight: '85%',
  },
  freeDonationHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 18, borderTopLeftRadius: 28, borderTopRightRadius: 28,
  },
  freeDonationTitle: { fontSize: 20, fontWeight: '700', color: '#FFF' },
  freeDonationBody: { padding: 20 },
  freeDonationFooter: { padding: 20, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  freeDonationSubmit: {
    flexDirection: 'row', gap: 8, padding: 16, borderRadius: 14,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center',
  },
  freeDonationSubmitText: { fontSize: 16, fontWeight: '700', color: '#FFF' },

  // List view
  listViewContainer: { flex: 1, backgroundColor: '#FFF' },
  listViewHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  listViewTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textDark },
  listStats: { flexDirection: 'row', gap: 8, padding: 16 },
  listStatItem: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  listStatNum: { fontSize: 20, fontWeight: '800' },
  listStatLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted, marginTop: 2 },
  listItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F8FAFC',
  },
  listItemDot: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  listItemAddress: { fontSize: 14, fontWeight: '600', color: COLORS.textDark },
  listItemCity: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  listItemRight: { alignItems: 'flex-end', gap: 4 },
  listItemDist: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  listNavBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: COLORS.secondaryBg, alignItems: 'center', justifyContent: 'center',
  },

  // User location marker - Google Maps style
  userMarkerContainer: {
    width: 80, height: 80, alignItems: 'center', justifyContent: 'center',
  },
  userMarkerPulse: {
    position: 'absolute', width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#4285F4',
  },
  userMarkerAccuracy: {
    position: 'absolute', width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(66, 133, 244, 0.1)',
    borderWidth: 1, borderColor: 'rgba(66, 133, 244, 0.2)',
  },
  userMarkerDot: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 5,
  },
  userMarkerDotInner: {
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: '#4285F4',
  },
  userMarkerHeading: {
    position: 'absolute', top: 8, alignItems: 'center',
  },
  userMarkerArrow: {
    width: 0, height: 0,
    borderLeftWidth: 6, borderRightWidth: 6, borderBottomWidth: 14,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    borderBottomColor: '#4285F4',
    opacity: 0.8,
  },

  // Card visual
  cardVisual: { marginBottom: 20, borderRadius: 16, overflow: 'hidden', ...SHADOWS.medium },
  cardVisualGradient: { padding: 20, borderRadius: 16, minHeight: 180, justifyContent: 'space-between' },
  cardChip: { marginBottom: 16 },
  cardVisualNumber: { fontSize: 20, fontWeight: '700', color: '#FFF', letterSpacing: 2, marginBottom: 16 },
  cardVisualBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  cardVisualLabel: { fontSize: 9, color: 'rgba(255,255,255,0.6)', fontWeight: '600', letterSpacing: 1 },
  cardVisualValue: { fontSize: 14, color: '#FFF', fontWeight: '600', marginTop: 2 },
  cardSecurityNote: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 16, padding: 12, borderRadius: 10,
    backgroundColor: COLORS.primaryBg,
  },
  cardSecurityText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },

  // Tap to Pay
  tapToPayCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#F59E0B15', alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#F59E0B30', marginBottom: 20,
  },
  tapToPayAmount: { fontSize: 32, fontWeight: '800', color: COLORS.textDark, marginBottom: 8 },
  tapToPayInstruction: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  tapToPayStartBtn: { borderRadius: 16, overflow: 'hidden', width: '100%' },
  tapToPayStartGradient: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 16, paddingHorizontal: 32, borderRadius: 16,
  },
  tapToPayStartText: { fontSize: 17, fontWeight: '700', color: '#FFF' },
  tapToPayPulse: {
    width: 140, height: 140, borderRadius: 70,
    backgroundColor: '#F59E0B20', alignItems: 'center', justifyContent: 'center',
  },
  tapToPayActiveCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: '#F59E0B', alignItems: 'center', justifyContent: 'center',
  },
  tapToPayWaiting: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', lineHeight: 22, marginTop: 12 },
  tapToPaySuccessCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center',
  },
});
