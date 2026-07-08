import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apolloClient } from '../apolloClient';
import { CURRENT_USER_QUERY } from '../graphql/operations';

export type UserRole = 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
  organizationId: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  role: UserRole | null;
  login: (token: string, refreshToken: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('learnflow_token');
      if (token) {
        try {
          const { data } = await apolloClient.query({
            query: CURRENT_USER_QUERY,
            fetchPolicy: 'network-only',
          });
          if (data?.currentUser) {
            setUser(data.currentUser);
          } else {
            localStorage.removeItem('learnflow_token');
            localStorage.removeItem('learnflow_refresh_token');
          }
        } catch (error) {
          console.error('Auth verification failed', error);
          localStorage.removeItem('learnflow_token');
          localStorage.removeItem('learnflow_refresh_token');
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const login = (token: string, refreshToken: string, userData: User) => {
    localStorage.setItem('learnflow_token', token);
    localStorage.setItem('learnflow_refresh_token', refreshToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('learnflow_token');
    localStorage.removeItem('learnflow_refresh_token');
    setUser(null);
    apolloClient.resetStore();
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!user,
        user,
        role: user?.role || null,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
