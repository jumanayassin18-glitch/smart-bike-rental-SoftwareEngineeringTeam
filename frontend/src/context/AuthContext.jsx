import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../api/client';

const AuthContext = createContext(null);

function parseValidToken(token) {
  if (!token || typeof token !== 'string') {
    return null;
  }

  try {
    const decoded = jwtDecode(token);
    if (!decoded || typeof decoded !== 'object') {
      return null;
    }

    // Check JWT expiration (exp is in seconds)
    if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
      return null;
    }

    const userId = decoded.user_id ?? decoded.id;
    if (userId === undefined || !decoded.role) {
      return null;
    }

    return {
      user_id: userId,
      id: userId,
      role: decoded.role,
      exp: decoded.exp || null,
    };
  } catch {
    return null;
  }
}

function readStoredUserProfile() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitialAuthState() {
  const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
  const decoded = parseValidToken(storedToken);

  if (!decoded) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    return { token: null, user: null };
  }

  const savedProfile = readStoredUserProfile();
  return {
    token: storedToken,
    user: {
      ...(savedProfile || {}),
      user_id: decoded.user_id,
      id: decoded.id,
      role: decoded.role,
      exp: decoded.exp,
    },
  };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getInitialAuthState);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setAuth({ token: null, user: null });
  }, []);

  const login = useCallback(
    (token, userProfile = null) => {
      const decoded = parseValidToken(token);
      if (!decoded) {
        logout();
        return null;
      }

      const nextUser = {
        ...(userProfile || {}),
        user_id: decoded.user_id,
        id: decoded.id,
        role: decoded.role,
        exp: decoded.exp,
      };

      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      setAuth({ token, user: nextUser });
      return nextUser;
    },
    [logout]
  );

  // Sync logout triggered by Axios interceptor or another browser tab
  useEffect(() => {
    const handleForceLogout = () => {
      setAuth({ token: null, user: null });
    };

    const handleStorageChange = (event) => {
      if (event.key === TOKEN_STORAGE_KEY || event.key === null) {
        setAuth(getInitialAuthState());
      }
    };

    window.addEventListener('auth:logout', handleForceLogout);
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('auth:logout', handleForceLogout);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Automatically log out when the JWT expires while the app is open
  useEffect(() => {
    if (!auth.user?.exp) {
      return undefined;
    }

    const msRemaining = auth.user.exp * 1000 - Date.now();
    if (msRemaining <= 0) {
      logout();
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      logout();
    }, msRemaining);

    return () => window.clearTimeout(timerId);
  }, [auth.user?.exp, logout]);

  const value = {
    token: auth.token,
    user: auth.user,
    isAuthenticated: Boolean(auth.user && auth.token),
    isAdmin: auth.user?.role === 'admin',
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
