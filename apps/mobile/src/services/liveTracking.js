// Live location during a tour, like WhatsApp live location: the phone keeps sharing its
// position every few seconds, even with the screen off, until the agent ends the tour.
// Android shows a permanent notification while it runs, as the system requires.
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import * as Battery from 'expo-battery';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabase';

export const TRACK_TASK = 'nova-live-location';
const KEY = '@nova_tour';
const HISTORY_EVERY_MS = 15000; // trail points for the dashboard; the live dot updates on every fix

let lastHistory = 0;

async function push(coords, collectorId) {
  const ts = new Date(coords.timestamp || Date.now()).toISOString();
  let battery = null;
  try { battery = await Battery.getBatteryLevelAsync(); } catch {}
  await supabase.from('collectors').update({
    last_location_lat: coords.latitude,
    last_location_lng: coords.longitude,
    last_location_timestamp: ts,
    last_location_accuracy: coords.accuracy ?? null,
    last_location_heading: coords.heading ?? null,
    last_location_speed: coords.speed ?? null,
    battery_level: battery,
  }).eq('id', collectorId);
  if (Date.now() - lastHistory > HISTORY_EVERY_MS) {
    lastHistory = Date.now();
    await supabase.from('collector_locations').insert([{
      collector_id: collectorId, latitude: String(coords.latitude), longitude: String(coords.longitude),
      accuracy: coords.accuracy ?? null, battery_level: battery, status: 'active', timestamp: ts,
    }]);
  }
}

// Must be defined at startup (imported from App.js) so Android can wake it in the background.
TaskManager.defineTask(TRACK_TASK, async ({ data, error }) => {
  if (error || !data?.locations?.length) return;
  try {
    const tour = JSON.parse((await AsyncStorage.getItem(KEY)) || 'null');
    if (!tour?.collectorId) return;
    const best = data.locations[data.locations.length - 1];
    await push({ ...best.coords, timestamp: best.timestamp }, tour.collectorId);
  } catch {}
});

export async function isOnTour() {
  try { return await Location.hasStartedLocationUpdatesAsync(TRACK_TASK); } catch { return false; }
}

/** Returns { ok: true } or { ok: false, reason } with a French message for the agent. */
export async function startTour(collectorId) {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') return { ok: false, reason: 'Autorisez la localisation pour commencer la tournée.' };
  const bg = await Location.requestBackgroundPermissionsAsync();
  if (bg.status !== 'granted') {
    return { ok: false, reason: 'Choisissez « Toujours autoriser » pour la localisation de Nova, sinon le suivi s’arrête quand l’écran s’éteint.' };
  }
  await AsyncStorage.setItem(KEY, JSON.stringify({ collectorId, startedAt: new Date().toISOString() }));
  await Location.startLocationUpdatesAsync(TRACK_TASK, {
    accuracy: Location.Accuracy.High,
    timeInterval: 10000,
    // 0, not a few metres: otherwise an agent standing at a door sends nothing and looks offline.
    distanceInterval: 0,
    deferredUpdatesInterval: 10000,
    pausesUpdatesAutomatically: false,
    activityType: Location.ActivityType.Fitness,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: 'Nova · tournée en cours',
      notificationBody: 'Votre position est partagée avec votre bureau.',
      notificationColor: '#F9D54A',
      killServiceOnDestroy: false,
    },
  });
  await supabase.from('collectors').update({ is_on_tour: true, tour_started_at: new Date().toISOString() }).eq('id', collectorId);
  try {
    const now = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    lastHistory = 0;
    await push({ ...now.coords, timestamp: now.timestamp }, collectorId);
  } catch {}
  return { ok: true };
}

/**
 * Android stops the location service when the app is updated, the phone restarts or the
 * system kills the app. If a tour was running, start it again silently (no permission prompt).
 */
export async function resumeTourIfNeeded(collectorId) {
  try {
    const tour = JSON.parse((await AsyncStorage.getItem(KEY)) || 'null');
    if (!tour || (collectorId && tour.collectorId !== collectorId)) return false;
    if (await Location.hasStartedLocationUpdatesAsync(TRACK_TASK)) return true;
    const fg = await Location.getForegroundPermissionsAsync();
    const bg = await Location.getBackgroundPermissionsAsync();
    if (fg.status !== 'granted' || bg.status !== 'granted') return false;
    const res = await startTour(tour.collectorId);
    return !!res.ok;
  } catch { return false; }
}

export async function stopTour(collectorId) {
  try {
    if (await Location.hasStartedLocationUpdatesAsync(TRACK_TASK)) await Location.stopLocationUpdatesAsync(TRACK_TASK);
  } catch {}
  await AsyncStorage.removeItem(KEY);
  if (collectorId) await supabase.from('collectors').update({ is_on_tour: false }).eq('id', collectorId);
}
