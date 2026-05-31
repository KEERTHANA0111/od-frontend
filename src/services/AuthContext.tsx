import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// ✅ User type
export interface user {
  regNo: string;
  id: number;
  name: string;
  email: string;
  type: 'student' | 'hod';
  department: string;
  rollNumber?: string;
}

// ✅ Context type
interface AuthContextType {
  user: user | null;
  token: string | null;
  login: (email: string, password: string) => Promise<{ success?: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
  setUser: (user: user | null) => void;
  setToken: (token: string | null) => void;
}

// ✅ Create context
const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  login: async () => ({ success: false }),
  logout: () => {},
  isAuthenticated: false,
  setUser: () => {},
  setToken: () => {},
});

// ✅ Export hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

// ✅ AuthProvider implementation
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<user | null>(null);
  const [token, setTokenState] = useState<string | null>(null);

  // ✅ Load token & user from localStorage on initial mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (storedToken) {
      setTokenState(storedToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }

    if (storedUser) {
      setUserState(JSON.parse(storedUser));
    }
  }, []);

  // ✅ Custom setToken to update state + localStorage
  const setToken = (token: string | null) => {
    if (token) {
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
    }
    setTokenState(token);
  };

  // ✅ Custom setUser to update state + localStorage
  const setUser = (user: user | null) => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
    setUserState(user);
  };

  // ✅ Login function
  const login = async (email: string, password: string) => {
    try {
      const res = await axios.post<{ token: string; user: user }>(
        'http://localhost:3000/api/auth/login',
        { email, password }
      );

      const { token, user } = res.data;

      setToken(token);
      setUser(user);

      return { success: true };
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || 'Login failed';
      return { error: errorMsg };
    }
  };

  // ✅ Logout function
  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!user && !!token,
        setUser,
        setToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
