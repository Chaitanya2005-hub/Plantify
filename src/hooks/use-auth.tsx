"use client";

import React, { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

interface User {
  email: string;
}

interface AuthContextType {
  user: User | null;
  signIn: (email: string) => void;
  signOut: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check for a logged-in user from cookie
    try {
      const storedUser = Cookies.get('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from cookie", error);
      Cookies.remove('user');
      Cookies.remove('auth-token');
    } finally {
        setLoading(false);
    }
  }, []);

  const signIn = (email: string) => {
    const newUser = { email };
    setUser(newUser);
    // Persist user and token in cookies
    Cookies.set('user', JSON.stringify(newUser), { expires: 1 });
    Cookies.set('auth-token', 'mock-token-for-demo', { expires: 1 });
    router.push('/dashboard');
  };

  const signOut = () => {
    setUser(null);
    // Remove user and token from cookies
    Cookies.remove('user');
    Cookies.remove('auth-token');
    router.push('/login');
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signOut, loading }}>
      {!loading && children}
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