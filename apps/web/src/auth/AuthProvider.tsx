import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1';

type ApiEnvelope<T> = { success: boolean; data: T; error?: { message?: string } };
export type CurrentUser = { _id: string; name: string; email: string; status: string };
export type OrganizationSummary = { organization: { _id: string; name: string; slug: string }; role: string };

type AuthContextValue = {
  user: CurrentUser | null;
  organizations: OrganizationSummary[];
  activeOrganizationId: string;
  accessToken: string | null;
  loading: boolean;
  error: string;
  clearError: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  createOrganization: (name: string) => Promise<void>;
  setActiveOrganizationId: (id: string) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);
let refreshInFlight: Promise<{ accessToken: string }> | null = null;

function refreshSession() {
  if (!refreshInFlight) {
    refreshInFlight = apiRequest<{ accessToken: string }>('/auth/refresh', { method: 'POST' })
      .finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}

async function apiRequest<T>(path: string, options: RequestInit = {}, accessToken?: string | null): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers, credentials: 'include' });
  const payload = await response.json() as ApiEnvelope<T>;
  if (!response.ok) throw new Error(payload.error?.message ?? 'The request could not be completed');
  return payload.data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [organizations, setOrganizations] = useState<OrganizationSummary[]>([]);
  const [activeOrganizationId, setActiveOrganizationId] = useState('');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async (token: string) => {
    const [profile, organizationData] = await Promise.all([
      apiRequest<{ user: CurrentUser }>('/auth/me', {}, token),
      apiRequest<{ organizations: OrganizationSummary[] }>('/organizations', {}, token),
    ]);
    setUser(profile.user);
    setOrganizations(organizationData.organizations);
    setActiveOrganizationId((current) => current || organizationData.organizations[0]?.organization._id || '');
  }, []);

  const establishSession = useCallback(async (path: '/auth/login' | '/auth/register', body: object) => {
    setError('');
    const result = await apiRequest<{ accessToken: string }>(path, { method: 'POST', body: JSON.stringify(body) });
    setAccessToken(result.accessToken);
    await loadProfile(result.accessToken);
  }, [loadProfile]);

  useEffect(() => {
    let active = true;
    const restore = async () => {
      try {
        const result = await refreshSession();
        if (!active) return;
        setAccessToken(result.accessToken);
        await loadProfile(result.accessToken);
      } catch {
        if (active) {
          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void restore();
    return () => { active = false; };
  }, [loadProfile]);

  useEffect(() => {
    if (!accessToken) return;
    const interval = window.setInterval(() => {
      void refreshSession().then(async (result) => {
        setAccessToken(result.accessToken);
        await loadProfile(result.accessToken);
      }).catch(() => {
        setAccessToken(null);
        setUser(null);
        setOrganizations([]);
        setActiveOrganizationId('');
      });
    }, 12 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [accessToken, loadProfile]);

  const login = useCallback(async (email: string, password: string) => {
    try { await establishSession('/auth/login', { email, password }); }
    catch (cause) { const message = cause instanceof Error ? cause.message : 'Sign in failed'; setError(message); throw cause; }
  }, [establishSession]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    try { await establishSession('/auth/register', { name, email, password }); }
    catch (cause) { const message = cause instanceof Error ? cause.message : 'Account creation failed'; setError(message); throw cause; }
  }, [establishSession]);

  const logout = useCallback(async () => {
    try { await apiRequest('/auth/logout', { method: 'POST' }); }
    finally {
      setAccessToken(null);
      setUser(null);
      setOrganizations([]);
      setActiveOrganizationId('');
    }
  }, []);

  const createOrganization = useCallback(async (name: string) => {
    if (!accessToken) throw new Error('Sign in to create an organization');
    setError('');
    const created = await apiRequest<{ organization: { _id: string } }>('/organizations', { method: 'POST', body: JSON.stringify({ name }) }, accessToken);
    const result = await apiRequest<{ organizations: OrganizationSummary[] }>('/organizations', {}, accessToken);
    setOrganizations(result.organizations);
    setActiveOrganizationId(created.organization._id);
  }, [accessToken]);

  const value = useMemo<AuthContextValue>(() => ({
    user, organizations, activeOrganizationId, accessToken, loading, error,
    clearError: () => setError(''),
    login, register, logout, createOrganization, setActiveOrganizationId,
  }), [user, organizations, activeOrganizationId, accessToken, loading, error, login, register, logout, createOrganization]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
