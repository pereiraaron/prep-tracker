import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { useAuthStore } from "@store/useAuthStore";

// Restore theme before render to prevent flash
const theme = localStorage.getItem("theme");
if (theme === "dark" || (!theme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
  document.documentElement.classList.add("dark");
}

useAuthStore.getState().hydrate();

createRoot(document.getElementById("root")!).render(<App />);

// Analytics (production only) starts once the page has loaded and the browser is
// idle, so session recording doesn't compete with the first render.
if (import.meta.env.PROD) {
  const startClarity = () =>
    import("@microsoft/clarity").then((Clarity) => Clarity.default.init("voau1fwlw1"));
  const whenIdle = () =>
    "requestIdleCallback" in window ? requestIdleCallback(startClarity, { timeout: 5000 }) : setTimeout(startClarity, 2000);
  if (document.readyState === "complete") whenIdle();
  else window.addEventListener("load", whenIdle, { once: true });
}
