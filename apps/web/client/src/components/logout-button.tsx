import React from 'react';
import { useSimpleAuth } from '@/hooks/use-simple-auth';
import { LogOut } from 'lucide-react';
import { useLocation } from 'wouter';

export function LogoutButton() {
  const { logout } = useSimpleAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      setLocation('/auth');
    } catch (error) {
      console.error('Logout error:', error);
      // Force redirect even if logout fails
      setLocation('/auth');
    }
  };

  return (
    <button 
      onClick={handleLogout}
      className="ml-auto text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors hover:scale-110 active:scale-95" 
      aria-label="Déconnexion"
    >
      <LogOut className="h-5 w-5" />
    </button>
  );
}