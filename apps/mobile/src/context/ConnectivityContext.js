import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { api } from '../services/api';
import { getPendingOfflineData, markAsSynced, clearSyncedData } from '../services/database';

const ConnectivityContext = createContext({});

export const useConnectivity = () => {
  const context = useContext(ConnectivityContext);
  if (!context) {
    throw new Error('useConnectivity must be used within a ConnectivityProvider');
  }
  return context;
};

export const ConnectivityProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingItems, setPendingItems] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  // Listen for network state changes
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const online = state.isConnected && state.isInternetReachable !== false;
      setIsOnline(online);

      // Auto-sync when coming back online
      if (online && pendingItems > 0) {
        syncData();
      }
    });

    // Check initial state
    NetInfo.fetch().then(state => {
      setIsOnline(state.isConnected && state.isInternetReachable !== false);
    });

    return () => unsubscribe();
  }, [pendingItems]);

  // Periodically check pending items count
  useEffect(() => {
    const checkPending = async () => {
      const data = await getPendingOfflineData();
      setPendingItems(data.totalPending);
    };

    checkPending();
    const interval = setInterval(checkPending, 30000);
    return () => clearInterval(interval);
  }, []);

  /**
   * Sync all pending offline data to the server.
   */
  const syncData = useCallback(async () => {
    if (isSyncing || !isOnline) return;

    setIsSyncing(true);
    try {
      const pending = await getPendingOfflineData();

      // Sync tracking data
      if (pending.tracking.length > 0) {
        const syncedIds = [];
        for (let i = 0; i < pending.tracking.length; i++) {
          const item = pending.tracking[i];
          const result = await api.post('/tracking', item);
          if (result.success) syncedIds.push(i);
        }
        if (syncedIds.length > 0) {
          await markAsSynced('OFFLINE_TRACKING', syncedIds);
        }
      }

      // Sync payment data
      if (pending.payments.length > 0) {
        const syncedIds = [];
        for (let i = 0; i < pending.payments.length; i++) {
          const item = pending.payments[i];
          const result = await api.post('/payments', item);
          if (result.success) syncedIds.push(i);
        }
        if (syncedIds.length > 0) {
          await markAsSynced('OFFLINE_PAYMENTS', syncedIds);
        }
      }

      // Sync visit data
      if (pending.visits.length > 0) {
        const syncedIds = [];
        for (let i = 0; i < pending.visits.length; i++) {
          const item = pending.visits[i];
          const result = await api.post('/visits', item);
          if (result.success) syncedIds.push(i);
        }
        if (syncedIds.length > 0) {
          await markAsSynced('OFFLINE_VISITS', syncedIds);
        }
      }

      // Clean up synced data
      await clearSyncedData();

      // Refresh pending count
      const updated = await getPendingOfflineData();
      setPendingItems(updated.totalPending);
      setLastSyncTime(new Date());

      console.log('Sync completed successfully');
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  }, [isSyncing, isOnline]);

  return (
    <ConnectivityContext.Provider
      value={{
        isOnline,
        pendingItems,
        isSyncing,
        lastSyncTime,
        syncData,
      }}
    >
      {children}
    </ConnectivityContext.Provider>
  );
};
