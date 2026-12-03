// import { createContext, useContext, useEffect, useState } from "react";
// import { authService } from "../services/authService";

// export const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // On page load: if a token is saved, ask the backend who we are
//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     if (!token) {
//       setLoading(false);
//       return;
//     }
//     authService
//       .me()
//       .then((data) => setUser(data.user))
//       .catch(() => localStorage.removeItem("token"))
//       .finally(() => setLoading(false));
//   }, []);

//   const saveSession = (data) => {
//     localStorage.setItem("token", data.token);
//     setUser(data.user);
//     return data.user;
//   };

//   const login = async (email, password) =>
//     saveSession(await authService.login(email, password));

//   const register = async (form) =>
//     saveSession(await authService.register(form));

//   const logout = () => {
//     localStorage.removeItem("token");
//     setUser(null);
//   };

//   return (
//     <AuthContext.Provider
//       value={{ user, loading, isAuthenticated: !!user, login, register, logout }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const ctx = useContext(AuthContext);
//   if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
//   return ctx;
// };



// // // src/context/AuthContext.jsx
// // // - The login survives page refreshes (saved in localStorage, read before the first screen is drawn).
// // // - The user is logged out only after 30 minutes without activity (mouse, keyboard, scroll, touch).
// // // - An expired / rejected token (HTTP 401 from the API) also ends the session.
// // import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

// // const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// // const IDLE_MS = 30 * 60 * 1000;      // 30 minutes without activity
// // const CHECK_MS = 15 * 1000;          // how often the idle time is checked
// // const WRITE_EVERY_MS = 10 * 1000;    // how often activity is saved
// // const ACTIVITY_KEY = 'resto_last_activity';
// // const EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];

// // const readJSON = (key) => {
// //   try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; }
// // };
// // const normalizeUser = (u) =>
// //   (u ? { ...u, name: u.name || u.fullName || u.full_name || u.username || u.email } : null);

// // const idleExpired = () => {
// //   const seen = Number(localStorage.getItem(ACTIVITY_KEY) || 0);
// //   return seen > 0 && Date.now() - seen > IDLE_MS;
// // };
// // const clearStorage = () => {
// //   ['token', 'user', ACTIVITY_KEY].forEach((k) => localStorage.removeItem(k));
// // };

// // // Runs once, synchronously, so a refresh never flashes the login page.
// // const loadInitial = () => {
// //   const token = localStorage.getItem('token');
// //   const user = normalizeUser(readJSON('user'));
// //   if (!token || !user) {
// //     if (token || localStorage.getItem('user')) clearStorage();
// //     return { token: null, user: null };
// //   }
// //   if (idleExpired()) {
// //     clearStorage();
// //     return { token: null, user: null };
// //   }
// //   return { token, user };
// // };

// // const AuthContext = createContext(null);

// // export function AuthProvider({ children }) {
// //   const [state, setState] = useState(loadInitial);

// //   const clear = useCallback(() => {
// //     clearStorage();
// //     setState({ token: null, user: null });
// //   }, []);

// //   // setSession({ token, user }) saves a login (used by login, register and the cart panel)
// //   const setSession = useCallback(({ token, user }) => {
// //     localStorage.setItem('token', token);
// //     localStorage.setItem('user', JSON.stringify(user));
// //     localStorage.setItem(ACTIVITY_KEY, String(Date.now()));
// //     setState({ token, user: normalizeUser(user) });
// //   }, []);

// //   const request = useCallback(async (path, body) => {
// //     let res;
// //     try {
// //       res = await fetch(`${API_BASE}${path}`, {
// //         method: 'POST',
// //         headers: { 'Content-Type': 'application/json' },
// //         body: JSON.stringify(body),
// //       });
// //     } catch {
// //       return { success: false, message: 'Cannot reach the server. Is the backend running?' };
// //     }
// //     const json = await res.json().catch(() => ({}));
// //     if (!res.ok || !json.token) {
// //       return { success: false, message: json.message || `Request failed (${res.status})` };
// //     }
// //     setSession({ token: json.token, user: json.user });
// //     return { success: true, token: json.token, user: normalizeUser(json.user), message: json.message };
// //   }, [setSession]);

// //   // login('a@b.com', 'secret')  or  login({ email, password })
// //   const login = useCallback(
// //     (a, b) => (a && typeof a === 'object' ? request('/auth/login', a) : request('/auth/login', { email: a, password: b })),
// //     [request]
// //   );
// //   const register = useCallback((body) => request('/auth/register', body), [request]);
// //   const logout = useCallback(async () => { clear(); }, [clear]);
// //   const updateUser = useCallback((patch) => {
// //     setState((s) => {
// //       if (!s.user) return s;
// //       const user = normalizeUser({ ...s.user, ...patch });
// //       localStorage.setItem('user', JSON.stringify(user));
// //       return { ...s, user };
// //     });
// //   }, []);

// //   // 30 minutes without activity -> logged out. Also reacts to a logout in another tab.
// //   useEffect(() => {
// //     if (!state.token) return undefined;

// //     let lastWrite = 0;
// //     const touch = () => {
// //       const t = Date.now();
// //       if (t - lastWrite < WRITE_EVERY_MS) return;
// //       lastWrite = t;
// //       localStorage.setItem(ACTIVITY_KEY, String(t));
// //     };
// //     const check = () => { if (idleExpired()) clear(); };
// //     const onVisible = () => { if (document.visibilityState === 'visible') check(); };
// //     const onStorage = (e) => {
// //       if (e.key === 'token' && !e.newValue) setState({ token: null, user: null });
// //     };

// //     touch();
// //     EVENTS.forEach((ev) => window.addEventListener(ev, touch, { passive: true }));
// //     document.addEventListener('visibilitychange', onVisible);
// //     window.addEventListener('storage', onStorage);
// //     const timer = setInterval(check, CHECK_MS);

// //     return () => {
// //       EVENTS.forEach((ev) => window.removeEventListener(ev, touch));
// //       document.removeEventListener('visibilitychange', onVisible);
// //       window.removeEventListener('storage', onStorage);
// //       clearInterval(timer);
// //     };
// //   }, [state.token, clear]);

// //   // The server rejected the token (expired or invalid) -> end the session.
// //   useEffect(() => {
// //     const original = window.fetch;
// //     window.fetch = async (...args) => {
// //       const res = await original(...args);
// //       try {
// //         const first = args[0];
// //         const url = typeof first === 'string' ? first : (first && first.url) || '';
// //         if (
// //           res.status === 401 &&
// //           url.startsWith(API_BASE) &&
// //           !/\/auth\/(login|register)/.test(url) &&
// //           localStorage.getItem('token')
// //         ) {
// //           clear();
// //         }
// //       } catch { /* never break a request */ }
// //       return res;
// //     };
// //     return () => { window.fetch = original; };
// //   }, [clear]);

// //   const value = useMemo(
// //     () => ({
// //       user: state.user,
// //       token: state.token,
// //       loading: false,
// //       isAuthenticated: !!(state.token && state.user),
// //       login, register, logout, setSession, updateUser,
// //     }),
// //     [state, login, register, logout, setSession, updateUser]
// //   );

// //   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// // }

// // export function useAuth() {
// //   const ctx = useContext(AuthContext);
// //   if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
// //   return ctx;
// // }

// // export default AuthProvider;





import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authService } from "../services/authService";

export const AuthContext = createContext(null);

const clearStoredAuth = () => {
  ["token", "accessToken", "authToken", "user"].forEach((key) => {
    try {
      localStorage.removeItem(key);
      sessionStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  });
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem("token");
      const rawUser = localStorage.getItem("user");
      if (!token || !rawUser) return null;
      return JSON.parse(rawUser);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem("token")));

  // On page load: if a token is saved, ask the backend who we are
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    authService
      .me()
      .then((data) => {
        if (!active) return;
        const nextUser = data?.user || data?.data?.user || data || null;
        setUser(nextUser);
        if (nextUser) {
          try {
            localStorage.setItem("user", JSON.stringify(nextUser));
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => {
        if (!active) return;
        clearStoredAuth();
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const saveSession = useCallback((data) => {
    const token =
      data?.token ||
      data?.accessToken ||
      data?.data?.token ||
      data?.data?.accessToken ||
      "";
    const nextUser = data?.user || data?.data?.user || null;

    if (token) {
      localStorage.setItem("token", token);
    }
    if (nextUser) {
      localStorage.setItem("user", JSON.stringify(nextUser));
    }
    setUser(nextUser);
    return nextUser;
  }, []);

  const login = useCallback(
    async (email, password) => saveSession(await authService.login(email, password)),
    [saveSession]
  );

  const register = useCallback(
    async (form) => saveSession(await authService.register(form)),
    [saveSession]
  );

  const updateUser = useCallback((patchOrUser) => {
    setUser((prev) => {
      const next =
        typeof patchOrUser === "function"
          ? patchOrUser(prev)
          : { ...(prev || {}), ...(patchOrUser || {}) };
      if (next) {
        try {
          localStorage.setItem("user", JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
      }
      return next;
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      if (typeof authService.logout === "function") {
        await authService.logout();
      }
    } catch {
      // ignore backend logout errors
    } finally {
      clearStoredAuth();
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        updateUser,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};

export default AuthProvider;