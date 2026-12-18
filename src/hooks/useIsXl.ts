import { useSyncExternalStore } from "react";

const XL_BREAKPOINT = 1280; // Tailwind xl
const QUERY = `(min-width: ${XL_BREAKPOINT}px)`;

const subscribe = (onChange: () => void) => {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
};

const getSnapshot = () => window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

/** True at Tailwind `xl` and up — for gating desktop-only sidebars. */
const useIsXl = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

export default useIsXl;
