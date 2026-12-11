import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { UserProfile, UserRole } from '../types/waste';
import { getSupabaseClient, isSupabaseConfigured } from '../services/supabaseClient';

interface AuthContextType {
  user: UserProfile | null;
  session: Session | null;
  supabaseUser: User | null;
  isAuthenticated: boolean;
  isLiveSupabase: boolean;
  isLoading: boolean;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    address?: string
  ) => Promise<{ success: boolean; message?: string; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
  switchRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function extractProfile(supabaseUser: User): UserProfile {
  const meta = supabaseUser.user_metadata || {};
  return {
    id: supabaseUser.id, // Authenticated user ID (auth.uid())
    email: supabaseUser.email || '',
    name: meta.name || supabaseUser.email?.split('@')[0] || 'Member',
    role: (meta.role as UserRole) || 'household',
    facility_name: meta.facility_name || '',
    address: meta.address || '',
    phone: meta.phone || supabaseUser.phone || '',
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<User | null>(null);
  const [isLiveSupabase, setIsLiveSupabase] = useState<boolean>(isSupabaseConfigured());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const client = getSupabaseClient();
    const configured = isSupabaseConfigured();
    setIsLiveSupabase(configured);

    if (!client || !configured) {
      setUser(null);
      setSession(null);
      setSupabaseUser(null);
      setIsLoading(false);
      return;
    }

    // 1. Check existing persisted session
    client.auth
      .getSession()
      .then(({ data: { session }, error }) => {
        if (error) {
          console.warn('Supabase getSession error:', error.message);
          setAuthError(error.message);
        }
        if (session?.user) {
          setSession(session);
          setSupabaseUser(session.user);
          setUser(extractProfile(session.user));
        } else {
          setSession(null);
          setSupabaseUser(null);
          setUser(null);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.warn('Failed to retrieve Supabase session:', err);
        setIsLoading(false);
      });

    // 2. Subscribe to Supabase auth state changes (sign in, sign out, token refresh)
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setSession(session);
        setSupabaseUser(session.user);
        setUser(extractProfile(session.user));
      } else {
        setSession(null);
        setSupabaseUser(null);
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setAuthError(null);
    const client = getSupabaseClient();

    if (!client || !isSupabaseConfigured()) {
      const err = 'Supabase credentials are not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.';
      setAuthError(err);
      return { success: false, error: err };
    }

    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthError(error.message);
        return { success: false, error: error.message };
      }

      if (data.session && data.user) {
        setSession(data.session);
        setSupabaseUser(data.user);
        setUser(extractProfile(data.user));
        return { success: true };
      }

      return { success: false, error: 'Sign in completed but no session was returned.' };
    } catch (err: any) {
      const msg = err.message || 'An unexpected error occurred during sign-in.';
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    address?: string
  ): Promise<{ success: boolean; message?: string; error?: string }> => {
    setAuthError(null);
    const client = getSupabaseClient();

    if (!client || !isSupabaseConfigured()) {
      const err = 'Supabase credentials are not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.';
      setAuthError(err);
      return { success: false, error: err };
    }

    try {
      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            name: name.trim(),
            role,
            address: address?.trim() || '',
          },
        },
      });

      if (error) {
        setAuthError(error.message);
        return { success: false, error: error.message };
      }

      if (data.user) {
        // If email confirmation is enabled, session may be null until user clicks the link
        if (!data.session) {
          return {
            success: true,
            message: 'Registration successful! A confirmation email has been sent. Please verify your email before signing in.',
          };
        }

        setSession(data.session);
        setSupabaseUser(data.user);
        setUser(extractProfile(data.user));
        return { success: true, message: 'Account successfully registered and signed in!' };
      }

      return { success: false, error: 'User could not be created.' };
    } catch (err: any) {
      const msg = err.message || 'An unexpected error occurred during registration.';
      setAuthError(msg);
      return { success: false, error: msg };
    }
  };

  const signOut = async (): Promise<void> => {
    const client = getSupabaseClient();
    if (client) {
      try {
        await client.auth.signOut();
      } catch (err) {
        console.warn('Signout error:', err);
      }
    }
    setSession(null);
    setSupabaseUser(null);
    setUser(null);
    setAuthError(null);
  };

  const updateProfile = async (data: Partial<UserProfile>): Promise<{ success: boolean; error?: string }> => {
    const client = getSupabaseClient();
    if (!client || !user) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const { data: updatedData, error } = await client.auth.updateUser({
        data: {
          name: data.name ?? user.name,
          role: data.role ?? user.role,
          facility_name: data.facility_name ?? user.facility_name,
          address: data.address ?? user.address,
          phone: data.phone ?? user.phone,
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (updatedData.user) {
        setUser(extractProfile(updatedData.user));
        return { success: true };
      }
      return { success: false, error: 'Update succeeded without returned user.' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const switchRole = async (role: UserRole): Promise<void> => {
    if (!user) return;
    await updateProfile({ role });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        supabaseUser,
        isAuthenticated: !!user && !!session,
        isLiveSupabase,
        isLoading,
        authError,
        signIn,
        signUp,
        signOut,
        updateProfile,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
