import { useAuth } from './use-auth';
import { useQuery } from '@tanstack/react-query';

export function useUser() {
  const { user } = useAuth();

  // Transform user object for components that expect a specific user structure
  const transformedUser = user ? {
    id: user.id,
    username: user.username,
    fullName: user.fullName || user.username,
    email: user.email,
    role: user.role,
    profileImage: user.profileImage,
  } : null;

  return {
    user: transformedUser,
    isAdmin: user?.role === 'admin',
    isAuthenticated: !!user,
  };
}