import { useAuthStore } from "@store/useAuthStore";

/**
 * Leave demo mode. A full page load (not client-side navigation) makes sure no
 * sample data stays in the query cache or in memory for a real session.
 */
export const exitDemo = (to: "/auth/login" | "/auth/register" = "/auth/login") => {
  useAuthStore.getState().logout();
  window.location.assign(to);
};
