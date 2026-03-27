import { useEffect, useRef } from 'react';
import { useAuth } from './use-auth';
import { queryClient } from '@/lib/queryClient';

/**
 * Hook pour maintenir la session active et gérer la reconnexion automatique
 */
export function useSessionKeeper() {
  const { user, loginMutation } = useAuth();
  const keepAliveIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  // Fonction pour maintenir la session active
  const keepSessionAlive = async () => {
    try {
      const response = await fetch('/api/user', {
        credentials: 'include',
        method: 'GET'
      });
      
      if (response.ok) {
        const userData = await response.json();
        queryClient.setQueryData(['/api/user'], userData);
      } else if (response.status === 401) {
        // Session expirée, tenter une reconnexion automatique si on a les identifiants
        const savedCredentials = localStorage.getItem('azirm_auto_login');
        if (savedCredentials) {
          try {
            const credentials = JSON.parse(savedCredentials);
            await loginMutation.mutateAsync(credentials);
          } catch (error) {
            console.log('Auto-reconnection failed, user needs to login manually');
            localStorage.removeItem('azirm_auto_login');
          }
        }
      }
    } catch (error) {
      console.log('Keep alive request failed:', error);
    }
  };

  // Fonction pour enregistrer l'activité utilisateur
  const updateActivity = () => {
    lastActivityRef.current = Date.now();
  };

  useEffect(() => {
    if (user) {
      // Démarrer le keep-alive toutes les 4 minutes
      keepAliveIntervalRef.current = setInterval(keepSessionAlive, 4 * 60 * 1000);

      // Écouter l'activité utilisateur
      const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
      events.forEach(event => {
        document.addEventListener(event, updateActivity, true);
      });

      return () => {
        if (keepAliveIntervalRef.current) {
          clearInterval(keepAliveIntervalRef.current);
        }
        events.forEach(event => {
          document.removeEventListener(event, updateActivity, true);
        });
      };
    }
  }, [user]);

  return { keepSessionAlive, updateActivity };
}