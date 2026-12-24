import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Local database service for Association Khouna Collector mobile app.
 * Provides offline storage using AsyncStorage for data that needs
 * to be synced when connectivity is restored.
 */

const STORAGE_KEYS = {
  OFFLINE_TRACKING: '@azirm_offline_tracking',
  OFFLINE_VISITS: '@azirm_offline_visits',
  OFFLINE_PAYMENTS: '@azirm_offline_payments',
};

/**
 * Save tracking data for offline sync.
 */
export const saveTrackingOffline = async (trackingData) => {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.OFFLINE_TRACKING);
    const items = existing ? JSON.parse(existing) : [];

    items.push({
      ...trackingData,
      savedAt: new Date().toISOString(),
      synced: false,
    });

    await AsyncStorage.setItem(STORAGE_KEYS.OFFLINE_TRACKING, JSON.stringify(items));
    console.log('Tracking data saved offline:', items.length, 'items');
    return true;
  } catch (error) {
    console.error('Failed to save tracking offline:', error);
    throw error;
  }
};

/**
 * Save visit data for offline sync.
 */
export const saveVisitOffline = async (visitData) => {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.OFFLINE_VISITS);
    const items = existing ? JSON.parse(existing) : [];

    items.push({
      ...visitData,
      savedAt: new Date().toISOString(),
      synced: false,
    });

    await AsyncStorage.setItem(STORAGE_KEYS.OFFLINE_VISITS, JSON.stringify(items));
    console.log('Visit data saved offline:', items.length, 'items');
    return true;
  } catch (error) {
    console.error('Failed to save visit offline:', error);
    throw error;
  }
};

/**
 * Save payment data for offline sync.
 */
export const savePaymentOffline = async (paymentData) => {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEYS.OFFLINE_PAYMENTS);
    const items = existing ? JSON.parse(existing) : [];

    items.push({
      ...paymentData,
      savedAt: new Date().toISOString(),
      synced: false,
    });

    await AsyncStorage.setItem(STORAGE_KEYS.OFFLINE_PAYMENTS, JSON.stringify(items));
    console.log('Payment data saved offline:', items.length, 'items');
    return true;
  } catch (error) {
    console.error('Failed to save payment offline:', error);
    throw error;
  }
};

/**
 * Get all pending (unsynced) offline data.
 */
export const getPendingOfflineData = async () => {
  try {
    const [tracking, visits, payments] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.OFFLINE_TRACKING),
      AsyncStorage.getItem(STORAGE_KEYS.OFFLINE_VISITS),
      AsyncStorage.getItem(STORAGE_KEYS.OFFLINE_PAYMENTS),
    ]);

    const trackingItems = tracking ? JSON.parse(tracking).filter(i => !i.synced) : [];
    const visitItems = visits ? JSON.parse(visits).filter(i => !i.synced) : [];
    const paymentItems = payments ? JSON.parse(payments).filter(i => !i.synced) : [];

    return {
      tracking: trackingItems,
      visits: visitItems,
      payments: paymentItems,
      totalPending: trackingItems.length + visitItems.length + paymentItems.length,
    };
  } catch (error) {
    console.error('Failed to get pending offline data:', error);
    return { tracking: [], visits: [], payments: [], totalPending: 0 };
  }
};

/**
 * Mark items as synced after successful upload.
 */
export const markAsSynced = async (storageKey, syncedIds) => {
  try {
    const key = STORAGE_KEYS[storageKey];
    if (!key) return;

    const existing = await AsyncStorage.getItem(key);
    if (!existing) return;

    const items = JSON.parse(existing).map((item, index) => {
      if (syncedIds.includes(index)) {
        return { ...item, synced: true };
      }
      return item;
    });

    await AsyncStorage.setItem(key, JSON.stringify(items));
  } catch (error) {
    console.error('Failed to mark items as synced:', error);
  }
};

/**
 * Clear all synced offline data to free storage.
 */
export const clearSyncedData = async () => {
  try {
    for (const key of Object.values(STORAGE_KEYS)) {
      const existing = await AsyncStorage.getItem(key);
      if (existing) {
        const items = JSON.parse(existing).filter(i => !i.synced);
        await AsyncStorage.setItem(key, JSON.stringify(items));
      }
    }
    console.log('Synced offline data cleared');
  } catch (error) {
    console.error('Failed to clear synced data:', error);
  }
};

/**
 * Get total count of pending items (for badge/indicator).
 */
export const getPendingCount = async () => {
  const data = await getPendingOfflineData();
  return data.totalPending;
};
