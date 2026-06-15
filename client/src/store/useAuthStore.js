import { create } from 'zustand';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth';

// Helper to retrieve initial values
const getSavedState = (key) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

export const useAuthStore = create((set, get) => ({
  user: getSavedState('rf_user'),
  accessToken: localStorage.getItem('rf_access_token'),
  refreshToken: localStorage.getItem('rf_refresh_token'),
  loading: false,
  error: null,

  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/register`, { name, email, password });
      const { user, accessToken, refreshToken } = response.data;

      localStorage.setItem('rf_user', JSON.stringify(user));
      localStorage.setItem('rf_access_token', accessToken);
      localStorage.setItem('rf_refresh_token', refreshToken);

      set({ user, accessToken, refreshToken, loading: false });
      return true;
    } catch (error) {
      const msg = error.response?.data?.error || 'Registration failed';
      set({ error: msg, loading: false });
      return false;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      const { user, accessToken, refreshToken } = response.data;

      localStorage.setItem('rf_user', JSON.stringify(user));
      localStorage.setItem('rf_access_token', accessToken);
      localStorage.setItem('rf_refresh_token', refreshToken);

      set({ user, accessToken, refreshToken, loading: false });
      return true;
    } catch (error) {
      const msg = error.response?.data?.error || 'Login failed';
      set({ error: msg, loading: false });
      return false;
    }
  },

  logout: async () => {
    const token = get().refreshToken;
    try {
      await axios.post(`${API_URL}/logout`, { refreshToken: token });
    } catch (e) {
      console.warn('Backend logout call warning:', e.message);
    }
    
    localStorage.removeItem('rf_user');
    localStorage.removeItem('rf_access_token');
    localStorage.removeItem('rf_refresh_token');

    set({ user: null, accessToken: null, refreshToken: null, error: null });
  },

  setAccessToken: (token) => {
    localStorage.setItem('rf_access_token', token);
    set({ accessToken: token });
  },

  clearError: () => set({ error: null })
}));
