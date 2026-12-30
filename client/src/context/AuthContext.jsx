import { createContext, useContext, useState } from 'react';
import { loadSession, saveSession } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const login = (next) => {
    saveSession(next);
    setSession(next);
  };

  return (
    <AuthContext.Provider value={{ user: session?.user, login, logout: () => login(null) }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
