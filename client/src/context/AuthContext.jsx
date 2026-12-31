import { createContext, useContext, useState } from 'react';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const [loggedIn, setLoggedIn] = useState(Boolean(localStorage.getItem('token')));
  const login = (token) => { localStorage.setItem('token', token); setLoggedIn(true); };
  const logout = () => { localStorage.removeItem('token'); setLoggedIn(false); };
  return <AuthContext.Provider value={{ loggedIn, login, logout }}>{children}</AuthContext.Provider>;
}
