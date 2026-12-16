import { create } from "zustand";
import { auth } from "@api/auth";
import { passkeyApi } from "@api/passkey";

const friendlyError = (err: unknown, fallback: string): string => {
  if (!(err instanceof Error)) return fallback;
  const msg = err.message.toLowerCase();
  if (msg.includes("failed to fetch") || msg.includes("networkerror") || msg.includes("load failed"))
    return "Unable to reach the server. Please check your connection and try again.";
  return err.message || fallback;
};

interface User {
  id: string;
  email: string;
  username?: string;
  role: string;
}

/** Sample user for demo mode (explore the app on mock data without an account). */
const DEMO_USER: User = { id: "demo-user", email: "", username: "Demo user", role: "user" };
const DEMO_FLAG = "demo";
const DEMO_DB_KEY = "demo-db";

interface AuthState {
  user: User | null;
  isDemo: boolean;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  passkeyLogin: (email?: string, rememberMe?: boolean) => Promise<void>;
  passkeyConditionalLogin: (signal: AbortSignal, rememberMe?: boolean) => Promise<void>;
  signup: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  socialLogin: (provider: string, code: string, redirectUri: string, rememberMe?: boolean) => Promise<void>;
  startDemo: () => void;
  logout: () => void;
  clearError: () => void;
  hydrate: () => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
}

const getStorage = () => {
  const remember = localStorage.getItem("remember") !== "false";
  return remember ? localStorage : sessionStorage;
};

const persistTokens = (accessToken: string, refreshToken: string, userData: User, rememberMe: boolean) => {
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem("token", accessToken);
  storage.setItem("refreshToken", refreshToken);
  storage.setItem("user", JSON.stringify(userData));
  localStorage.setItem("remember", String(rememberMe));
};

/** Clear a real session's tokens (e.g. before entering demo mode). */
const clearSession = () => {
  for (const storage of [localStorage, sessionStorage]) {
    storage.removeItem("token");
    storage.removeItem("refreshToken");
    storage.removeItem("user");
  }
  localStorage.removeItem("remember");
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  refreshToken: null,
  isDemo: false,
  isAuthenticated: false,
  isHydrated: false,
  isLoading: false,
  error: null,

  login: async (email: string, password: string, rememberMe = true) => {
    set({ isLoading: true, error: null });
    try {
      const { accessToken, refreshToken, user } = await auth.login(email, password);
      const userData = {
        id: user.id,
        email,
        username: user.username,
        role: user.role,
      };
      persistTokens(accessToken, refreshToken, userData, rememberMe);
      set({
        token: accessToken,
        refreshToken,
        user: userData,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error: friendlyError(err, "Login failed"),
      });
    }
  },

  passkeyLogin: async (email?: string, rememberMe = true) => {
    set({ isLoading: true, error: null });
    try {
      const { options, challengeId } = await passkeyApi.getLoginOptions(email);
      const { startAuthentication } = await import("@simplewebauthn/browser");
      const credential = await startAuthentication({ optionsJSON: options });
      const { accessToken, refreshToken, user } = await passkeyApi.verifyLogin(challengeId, credential);
      const userData = {
        id: user.id,
        email: email || "",
        username: user.username,
        role: user.role,
      };
      persistTokens(accessToken, refreshToken, userData, rememberMe);
      set({
        token: accessToken,
        refreshToken,
        user: userData,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      if (err instanceof Error && err.name === "NotAllowedError") {
        set({ isLoading: false });
        return;
      }
      set({
        isLoading: false,
        error: friendlyError(err, "No passkey found for this account. Sign in with email first, then register a passkey in Settings."),
      });
    }
  },

  passkeyConditionalLogin: async (signal: AbortSignal, rememberMe = true) => {
    try {
      const { options, challengeId } = await passkeyApi.getLoginOptions(undefined, signal);
      const { startAuthentication } = await import("@simplewebauthn/browser");
      const credential = await startAuthentication({
        optionsJSON: options,
        useBrowserAutofill: true,
      });
      const { accessToken, refreshToken, user } = await passkeyApi.verifyLogin(challengeId, credential, signal);
      const userData = {
        id: user.id,
        email: "",
        username: user.username,
        role: user.role,
      };
      persistTokens(accessToken, refreshToken, userData, rememberMe);
      set({
        token: accessToken,
        refreshToken,
        user: userData,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch {
      // Conditional mediation errors are silent — the user either
      // cancelled, the signal was aborted, or autofill isn't available.
    }
  },

  signup: async (email: string, password: string, rememberMe = true) => {
    set({ isLoading: true, error: null });
    try {
      await auth.register(email, password);
      const { accessToken, refreshToken, user } = await auth.login(email, password);
      const userData = {
        id: user.id,
        email,
        username: user.username,
        role: user.role,
      };
      persistTokens(accessToken, refreshToken, userData, rememberMe);
      set({
        token: accessToken,
        refreshToken,
        user: userData,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error: friendlyError(err, "Signup failed"),
      });
    }
  },

  socialLogin: async (provider: string, code: string, redirectUri: string, rememberMe = true) => {
    set({ isLoading: true, error: null });
    try {
      const { accessToken, refreshToken, user } = await auth.socialLogin(provider, code, redirectUri);
      const userData = {
        id: user.id,
        email: "",
        username: user.username,
        role: user.role,
      };
      persistTokens(accessToken, refreshToken, userData, rememberMe);
      set({
        token: accessToken,
        refreshToken,
        user: userData,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      set({
        isLoading: false,
        error: friendlyError(err, "Social login failed"),
      });
    }
  },

  startDemo: () => {
    clearSession();
    localStorage.setItem(DEMO_FLAG, "true");
    set({
      user: DEMO_USER,
      token: "demo",
      refreshToken: null,
      isDemo: true,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });
  },

  logout: () => {
    localStorage.removeItem(DEMO_FLAG);
    localStorage.removeItem(DEMO_DB_KEY);
    clearSession();
    set({
      user: null,
      token: null,
      refreshToken: null,
      isDemo: false,
      isAuthenticated: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),

  setTokens: (accessToken: string, refreshToken: string) => {
    const storage = getStorage();
    storage.setItem("token", accessToken);
    storage.setItem("refreshToken", refreshToken);
    set({ token: accessToken, refreshToken });
  },

  hydrate: () => {
    if (localStorage.getItem(DEMO_FLAG) === "true") {
      set({ user: DEMO_USER, token: "demo", isDemo: true, isAuthenticated: true, isHydrated: true });
      return;
    }
    const storage = getStorage();
    const token = storage.getItem("token");
    const refreshToken = storage.getItem("refreshToken");
    const userJson = storage.getItem("user");
    if (token && userJson) {
      try {
        const user = JSON.parse(userJson) as User;
        set({
          token,
          refreshToken,
          user,
          isAuthenticated: true,
          isHydrated: true,
        });
        return;
      } catch {
        // corrupted data, fall through to clear
      }
    }
    clearSession();
    set({ isHydrated: true });
  },
}));
