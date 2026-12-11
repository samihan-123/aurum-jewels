import { createContext, useContext, useEffect, useState } from "react";
import { getMe, getToken, loginUser, registerUser, saveToken } from "../api/client";

/**
 * Holds "who is signed in" for the whole app.
 * Any component can call useAuth() to get the user, or to log in / out.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true while we check a saved token on page load, so we don't flash "Sign in"
  const [checking, setChecking] = useState(Boolean(getToken()));

  // On first load: if a token was saved earlier, ask the backend who it belongs to.
  // If the token has expired, the backend says 401 and we forget it.
  useEffect(() => {
    if (!getToken()) return;
    getMe()
      .then(setUser)
      .catch(() => saveToken(null))
      .finally(() => setChecking(false));
  }, []);

  const handleAuth = ({ token, user }) => {
    saveToken(token);
    setUser(user);
    return user;
  };

  const login = (email, password) => loginUser({ email, password }).then(handleAuth);

  const register = (name, email, password) => registerUser({ name, email, password }).then(handleAuth);

  const logout = () => {
    saveToken(null);
    setUser(null);
  };

  const value = {
    user,
    checking,
    isAdmin: user?.role === "ADMIN",
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
