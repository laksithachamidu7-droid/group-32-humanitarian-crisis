import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react';

import { login as loginApi } from '../services/authService';

const AuthContext = createContext(null);

const STORAGE_KEY = 'reliefai_auth';

function readSession() {
  try {
    const session = JSON.parse(
      sessionStorage.getItem(STORAGE_KEY)
    );

    if (
      !session?.token ||
      !session?.user ||
      !(Date.parse(session.expiresAt) > Date.now())
    ) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return session;

  } catch {
    return null;
  }
}

export function getDashboardPath(role) {
  switch (role) {
    case 'Admin':
      return '/dashboard';

    case 'Victim':
      return '/citizen-dashboard';

    case 'Volunteer':
      return '/volunteer-dashboard';

    case 'Donor':
      return '/donor-dashboard';

    default:
      return '/';
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  async function login(email, password) {
    const data = await loginApi(email, password);

    if (
      !data?.token ||
      !data?.user ||
      !(Date.parse(data.expiresAt) > Date.now())
    ) {
      throw new Error('Invalid authentication response.');
    }

    const newSession = {
      token: data.token,
      user: data.user,
      expiresAt: data.expiresAt
    };

    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(newSession)
    );

    setSession(newSession);

    return data.user;
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }

  useEffect(() => {
    if (!session) return;

    const remaining =
      Date.parse(session.expiresAt) - Date.now();

    if (remaining <= 0) {
      logout();
      return;
    }

    const timer = setTimeout(logout, remaining);

    return () => clearTimeout(timer);

  }, [session]);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? null,
        isAuthenticated: Boolean(session),
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}