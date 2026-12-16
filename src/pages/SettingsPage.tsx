import usePageTitle from "@hooks/usePageTitle";
import Layout from "@components/Layout";
import PageHeader from "@components/PageHeader";
import PasskeySection from "@components/settings/PasskeySection";
import { User, Moon, Sun, Settings as SettingsIcon, Palette, Fingerprint } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuthStore } from "@store/useAuthStore";

const SettingsPage = () => {
  usePageTitle("Settings");
  const user = useAuthStore((s) => s.user);
  const isDemo = useAuthStore((s) => s.isDemo);
  const [isDark, setIsDark] = useState(() => {
    const stored = localStorage.getItem("theme");
    if (stored) return stored === "dark";
    return document.documentElement.classList.contains("dark");
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  return (
    <Layout>
      <PageHeader
        icon={SettingsIcon}
        iconColor="bg-slate-500/15 text-slate-600 dark:text-slate-300"
        title="Settings"
        subtitle="Manage your account and preferences"
      />

      <div className="max-w-2xl space-y-4">
        {/* Profile */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <User className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-display text-sm font-semibold">Profile</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl font-display text-lg font-bold text-primary-foreground bg-gradient-to-br from-primary to-primary/70 shadow-md shadow-primary/20">
              {(user?.username || user?.email || "U")[0].toUpperCase()}
            </div>
            <div>
              <p className="font-display text-sm font-semibold">
                {user?.username || user?.email?.split("@")[0] || "User"}
              </p>
              {user?.email && <p className="text-xs text-muted-foreground">{user.email}</p>}
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-display text-sm font-semibold">Appearance</h2>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-secondary">
                {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-sm font-medium">{isDark ? "Dark" : "Light"} Mode</p>
                <p className="text-xs text-muted-foreground">Toggle your preferred theme</p>
              </div>
            </div>
            <button
              onClick={() => setIsDark(!isDark)}
              className={`relative h-7 w-12 rounded-full transition-colors duration-200 ${isDark ? "bg-primary" : "bg-border"}`}
              aria-label="Toggle theme"
            >
              <div
                className={`absolute top-0.5 h-6 w-6 rounded-full bg-card shadow-sm transition-all duration-200 ${isDark ? "translate-x-5" : "translate-x-0.5"}`}
              />
            </button>
          </div>
        </div>

        {/* Security – Passkeys (need a real account, so not in the demo) */}
        {isDemo ? (
          <div className="glass-card rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <Fingerprint className="h-4 w-4 text-muted-foreground" />
              <h2 className="font-display text-sm font-semibold">Passkeys</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Create an account to sign in with a passkey instead of a password.
            </p>
          </div>
        ) : (
          <PasskeySection />
        )}
      </div>
    </Layout>
  );
};

export default SettingsPage;
