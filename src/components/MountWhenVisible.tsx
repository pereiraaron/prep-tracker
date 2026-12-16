import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders `fallback` until the placeholder comes within `rootMargin` of the
 * viewport, then mounts `children` for good. Keeps expensive below-the-fold
 * content (charts) from blocking the first render.
 */
const MountWhenVisible = ({
  children,
  fallback,
  rootMargin = "300px",
}: {
  children: ReactNode;
  fallback: ReactNode;
  rootMargin?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const el = ref.current;
    if (visible || !el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  if (visible) return <>{children}</>;
  return <div ref={ref}>{fallback}</div>;
};

export default MountWhenVisible;
