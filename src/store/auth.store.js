import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Global auth state — persisted to localStorage.
 * Zustand equivalent of Spring Security's SecurityContext.
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:         null,
      accessToken:  null,
      refreshToken: null,
      isLoading:    false,

      setAuth: (user, accessToken, refreshToken) => {
        localStorage.setItem('accessToken',  accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        set({ user, accessToken, refreshToken });
      },

      clearAuth: () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        set({ user: null, accessToken: null, refreshToken: null });
      },

      setUser:      (user)      => set({ user }),
      setLoading:   (isLoading) => set({ isLoading }),
      isAuthenticated: ()       => !!get().accessToken,
      isAdmin:         ()       => get().user?.role === 'ADMIN',
      isInstructor:    ()       => get().user?.role === 'INSTRUCTOR',
    }),
    {
      name:    'edubooking-auth',
      partialize: (state) => ({
        user:         state.user,
        accessToken:  state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
);