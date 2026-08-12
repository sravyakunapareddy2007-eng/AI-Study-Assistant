import React, { createContext, useContext, useState, useEffect } from "react";
import api, { setAuthToken } from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  // Sync token header and fetch profile on startup
  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        setAuthToken(token);
        try {
          const res = await api.get("/api/auth/profile");
          setUser(res.data);
        } catch (err) {
          console.error("Token verification failed, logging out:", err);
          logout();
        }
      }
      setLoading(false);
    };
    initializeAuth();
  }, [token]);

  const login = async (username, password) => {
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { username, password });
      const { access_token, user: loggedUser } = res.data;
      
      localStorage.setItem("token", access_token);
      setToken(access_token);
      setUser(loggedUser);
      setAuthToken(access_token);
      return loggedUser;
    } catch (err) {
      setLoading(false);
      throw err.response?.data?.detail || "Login request failed";
    }
  };

  const register = async (username, email, password) => {
    setLoading(true);
    try {
      const res = await api.post("/api/auth/register", { username, email, password });
      const { access_token, user: loggedUser } = res.data;
      
      localStorage.setItem("token", access_token);
      setToken(access_token);
      setUser(loggedUser);
      setAuthToken(access_token);
      return loggedUser;
    } catch (err) {
      setLoading(false);
      throw err.response?.data?.detail || "Registration request failed";
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setAuthToken(null);
  };

  const forgotPassword = async (email) => {
    try {
      const res = await api.post("/api/auth/forgot-password", { email });
      return res.data?.message;
    } catch (err) {
      throw err.response?.data?.detail || "Password recovery request failed";
    }
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await api.put("/api/auth/profile", profileData);
      setUser(res.data);
      return res.data;
    } catch (err) {
      throw err.response?.data?.detail || "Failed to update profile details";
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        forgotPassword,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
