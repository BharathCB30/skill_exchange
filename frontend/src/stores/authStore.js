import { create } from 'zustand';
import api from '../shared/api/axios';

const getUserFromStorage = () => {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed) return null;
    return { ...parsed, id: parsed.id || parsed._id, _id: parsed._id || parsed.id };
  } catch {
    return null;
  }
};

const useAuthStore = create((set, get) => ({
  user: getUserFromStorage(),
  token: localStorage.getItem('token') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,

  setAuth: (user, token, refreshToken) => {
    const formattedUser = { ...user, id: user?.id || user?._id, _id: user?._id || user?.id };
    localStorage.setItem('user', JSON.stringify(formattedUser));
    localStorage.setItem('token', token);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
    set({ user: formattedUser, token, refreshToken, isAuthenticated: true });
  },

  updateUser: (userData) => {
    const currentUser = get().user || {};
    const updated = { ...currentUser, ...userData, id: userData.id || userData._id || currentUser.id, _id: userData._id || userData.id || currentUser._id };
    localStorage.setItem('user', JSON.stringify(updated));
    set({ user: updated });
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    set({ user: null, token: null, refreshToken: null, isAuthenticated: false });
  },

  refreshSession: async () => {
    try {
      const refreshToken = get().refreshToken;
      if (!refreshToken) return false;

      const res = await api.post('/auth/refresh-token', { refreshToken });
      const { token, refreshToken: newRefreshToken } = res.data;

      localStorage.setItem('token', token);
      localStorage.setItem('refreshToken', newRefreshToken);
      set({ token, refreshToken: newRefreshToken });
      return true;
    } catch {
      get().logout();
      return false;
    }
  },

  fetchProfile: async () => {
    try {
      set({ isLoading: true });
      const res = await api.get('/auth/profile');
      const formattedUser = { ...res.data, id: res.data._id || res.data.id, _id: res.data._id || res.data.id };
      localStorage.setItem('user', JSON.stringify(formattedUser));
      set({ user: formattedUser, isLoading: false });
      return formattedUser;
    } catch {
      set({ isLoading: false });
      return null;
    }
  },
}));

export default useAuthStore;
