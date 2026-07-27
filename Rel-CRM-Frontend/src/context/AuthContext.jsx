import { createContext, useState, useCallback } from "react";

export const AuthContext = createContext();

// All localStorage keys owned by a user session
const SESSION_KEYS = [
  "access",
  "refresh",
  "user_name",
  "user_email",
  "google_integration_state",
];

const clearSession = () => {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
};

export const AuthProvider = ({ children }) => {
  const [accessToken, setAccessToken] = useState(
    () => localStorage.getItem("access")
  );

  // Derived user info — sourced from localStorage on mount,
  // kept in sync via login() / setUserInfo()
  const [userName, setUserName] = useState(
    () => localStorage.getItem("user_name") || ""
  );
  const [userEmail, setUserEmail] = useState(
    () => localStorage.getItem("user_email") || ""
  );

  /**
   * login() — called after successful token acquisition.
   * Persists tokens and optionally user profile info.
   */
  const login = useCallback((access, refresh, name = "", email = "") => {
    localStorage.setItem("access", access);
    localStorage.setItem("refresh", refresh);
    if (name)  localStorage.setItem("user_name", name);
    if (email) localStorage.setItem("user_email", email);

    setAccessToken(access);
    if (name)  setUserName(name);
    if (email) setUserEmail(email);
  }, []);

  /**
   * setUserInfo() — update profile information in context + localStorage
   * without re-issuing tokens (e.g. after fetching /api/me/).
   */
  const setUserInfo = useCallback((name, email) => {
    if (name !== undefined) {
      localStorage.setItem("user_name", name);
      setUserName(name);
    }
    if (email !== undefined) {
      localStorage.setItem("user_email", email);
      setUserEmail(email);
    }
  }, []);

  /**
   * logout() — wipes ALL session-related state so the next user
   * starts completely fresh.
   */
  const logout = useCallback(() => {
    clearSession();
    setAccessToken(null);
    setUserName("");
    setUserEmail("");
  }, []);

  const value = {
    accessToken,
    userName,
    userEmail,
    login,
    logout,
    setUserInfo,
    isAuthenticated: !!accessToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};