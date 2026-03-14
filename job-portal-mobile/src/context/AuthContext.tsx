import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainerRef, CommonActions } from '@react-navigation/native';
import { User, Interviewer, AuthResponse } from '../types';
import { apiService } from '../services/api';

type AuthUser = User | Interviewer;

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  isLoading: boolean;
  isInterviewer: boolean;
  isEmployer: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; password: string; userType: string; phone?: string }) => Promise<void>;
  interviewerLogin: (email: string, password: string) => Promise<void>;
  interviewerRegister: (data: { name: string; email: string; password: string; company?: string; expertise: string[]; experience: number; phone?: string }) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  resetAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
  IS_INTERVIEWER: 'auth_is_interviewer',
};

// Global navigation ref - singleton pattern
let navigationRef: NavigationContainerRef<any> | null = null;

export const setGlobalNavigationRef = (ref: NavigationContainerRef<any>) => {
  navigationRef = ref;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInterviewer, setIsInterviewer] = useState(false);
  const [isEmployer, setIsEmployer] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Track auth state for navigation changes
  const [authState, setAuthState] = useState({
    token: null as string | null,
    isLoading: true,
  });

  // Load stored auth on mount
  useEffect(() => {
    loadStoredAuth();
  }, []);

  // Handle navigation when auth state changes
  useEffect(() => {
    if (!authState.isLoading && !authState.token && navigationRef) {
      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        })
      );
    }
  }, [authState.token, authState.isLoading]);

  const loadStoredAuth = async () => {
    try {
      const [storedToken, storedUser, storedIsInterviewer] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.TOKEN),
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.IS_INTERVIEWER),
      ]);

      if (storedToken && storedUser) {
        const parsedUser = JSON.parse(storedUser);
        const userType = parsedUser.userType;
        setToken(storedToken);
        setUser(parsedUser);
        setIsInterviewer(storedIsInterviewer === 'true');
        setIsEmployer(userType === 'employer');
        setAuthState({ token: storedToken, isLoading: false });
      } else {
        setAuthState({ token: null, isLoading: false });
      }
    } catch (err) {
      console.error('Failed to load auth:', err);
      await clearAuthStorage();
      setAuthState({ token: null, isLoading: false });
    } finally {
      setIsLoading(false);
    }
  };

  const clearAuthStorage = async () => {
    try {
      await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER, STORAGE_KEYS.IS_INTERVIEWER]);
    } catch (err) {
      console.error('Error clearing storage:', err);
    }
  };

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const resetAuth = useCallback(() => {
    setToken(null);
    setUser(null);
    setIsInterviewer(false);
    setIsEmployer(false);
    setError(null);
  }, []);

  const logout = useCallback(async () => {
    try {
      // 1. Clear from AsyncStorage first
      await clearAuthStorage();
      
      // 2. Clear all auth data from state
      setToken(null);
      setUser(null);
      setIsInterviewer(false);
      setIsEmployer(false);
      setError(null);
      
      // 3. Update auth state
      setAuthState({ token: null, isLoading: false });
      
      // 4. Navigate to Login screen using global navigation ref
      if (navigationRef) {
        navigationRef.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          })
        );
      }
    } catch (err) {
      console.error('Logout error:', err);
      // Force clear state even on error
      setToken(null);
      setUser(null);
      setIsInterviewer(false);
      setIsEmployer(false);
      setError(null);
      setAuthState({ token: null, isLoading: false });
      
      // Still try to navigate on error
      if (navigationRef) {
        navigationRef.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          })
        );
      }
    }
  }, []);

  const saveAuthData = async (response: AuthResponse, interviewer: boolean) => {
    const userData = response.user || response.interviewer;
    if (!userData) {
      throw new Error('Invalid response: user data not found');
    }
    
    const userType = (userData as any).userType;
    const isEmployerUser = userType === 'employer';
    
    await AsyncStorage.multiSet([
      [STORAGE_KEYS.TOKEN, response.token],
      [STORAGE_KEYS.USER, JSON.stringify(userData)],
      [STORAGE_KEYS.IS_INTERVIEWER, interviewer.toString()],
    ]);
    
    setToken(response.token);
    setUser(userData);
    setIsInterviewer(interviewer);
    setIsEmployer(isEmployerUser);
    setAuthState({ token: response.token, isLoading: false });
  };

  const login = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      const response: AuthResponse = await apiService.login(email, password);
      await saveAuthData(response, false);
    } catch (err: any) {
      const message = err.message || 'Login failed. Please try again.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  const register = useCallback(async (data: { name: string; email: string; password: string; userType: string; phone?: string }) => {
    setError(null);
    try {
      const response: AuthResponse = await apiService.register(data);
      await saveAuthData(response, false);
    } catch (err: any) {
      const message = err.message || 'Registration failed. Please try again.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  const interviewerLogin = useCallback(async (email: string, password: string) => {
    setError(null);
    try {
      const response: AuthResponse = await apiService.interviewerLogin(email, password);
      await saveAuthData(response, true);
    } catch (err: any) {
      const message = err.message || 'Login failed. Please try again.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  const interviewerRegister = useCallback(async (data: { name: string; email: string; password: string; company?: string; expertise: string[]; experience: number; phone?: string }) => {
    setError(null);
    try {
      const response: AuthResponse = await apiService.interviewerRegister(data);
      await saveAuthData(response, true);
    } catch (err: any) {
      const message = err.message || 'Registration failed. Please try again.';
      setError(message);
      throw new Error(message);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading: isLoading,
      isLoading,
      isInterviewer,
      isEmployer,
      isAuthenticated: !!token,
      error,
      login,
      register,
      interviewerLogin,
      interviewerRegister,
      logout,
      clearError,
      resetAuth,
    }),
    [
      user,
      token,
      isLoading,
      isInterviewer,
      isEmployer,
      error,
      login,
      register,
      interviewerLogin,
      interviewerRegister,
      logout,
      clearError,
      resetAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
