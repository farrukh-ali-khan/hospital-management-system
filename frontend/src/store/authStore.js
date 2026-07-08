import { create } from "zustand";
import api from "../lib/axios";

const storedUser = localStorage.getItem("user");

export const useAuthStore = create((set) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  isAuthenticated: !!localStorage.getItem("accessToken"),
  loading: false,

  login: async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    const { user, accessToken, refreshToken } = data.data;

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("user", JSON.stringify(user));

    set({ user, isAuthenticated: true });
    return user;
  },

  register: async (name, email, password) => {
    await api.post("/auth/register", { name, email, password });
    const { data } = await api.post("/auth/login", { email, password });
    const { user, accessToken, refreshToken } = data.data;

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("user", JSON.stringify(user));

    set({ user, isAuthenticated: true });
    return user;
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // clear local session even if server call fails
    }
    localStorage.clear();
    set({ user: null, isAuthenticated: false });
  },
}));
