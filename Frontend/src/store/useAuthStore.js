import { create } from "zustand";
import supabase from "../lib/supabaseClient";

export const useAuthStore = create((set) => ({
  user: null,
  loading: false,
  error: null,

  // SIGNUP
  signup: async (email, password) => {
    set({ loading: true, error: null });

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      set({ error: error.message, loading: false });
      return { data: null, error };
    }

    set({ user: data.user, loading: false });
    return { data, error: null };
  },

  // LOGIN
  login: async (email, password) => {
    set({ loading: true, error: null });

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      set({ error: error.message, loading: false });
      return { data: null, error };
    }

    set({ user: data.user, loading: false });
    return { data, error: null };
  },

  // LOGOUT
  logout: async () => {
    set({ loading: true, error: null });
    const { error } = await supabase.auth.signOut();

    if (error) {
      set({ error: error.message, loading: false });
      return { error };
    }

    set({ user: null });
    set({ loading: false });
    return { error: null };
  },

  // CHECK SESSION (IMPORTANT 🔥)
  checkAuth: async () => {
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      set({ error: error.message });
      return { data: null, error };
    }

    set({ user: data.user });
    return { data, error: null };
  },
}));