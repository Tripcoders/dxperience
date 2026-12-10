"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  type Ref,
  type MouseEvent,
} from "react";

export type RouteView = "home" | "work" | "case" | "about" | "news" | "contact";

export interface Route {
  view: RouteView;
  slug?: string;
}

export interface RouterCtx {
  route: Route;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterCtx>({
  route: { view: "home" },
  navigate: () => {},
});

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#/, "").replace(/^\/+/, "");
  const [head, second] = clean.split("/");
  switch (head) {
    case "work":
      if (second) return { view: "case", slug: second };
      return { view: "work" };
    case "about":
      return { view: "about" };
    case "news":
      return { view: "news" };
    case "contact":
      return { view: "contact" };
    default:
      return { view: "home" };
  }
}

export function routeToKey(route: Route): string {
  return route.view === "case" ? `case/${route.slug}` : route.view;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  // The first render is ALWAYS home — server and client must paint the
  // identical tree or React hydration fails (the classic server/client
  // `typeof window` branch). The real URL is synced in the mount effect
  // a beat after hydration; deep links then flow through Shell's
  // chunk-gated boot, so a reload on #/work still boots onto Work.
  const [route, setRoute] = useState<Route>({ view: "home" });

  useEffect(() => {
    const sync = () => {
      const next = parseHash(window.location.hash);
      setRoute((prev) =>
        routeToKey(prev) === routeToKey(next) ? prev : next,
      );
    };
    // Read the initial hash only after mount — never during render.
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const navigate = useCallback((to: string) => {
    const target = `#${to.startsWith("/") ? to : `/${to}`}`;
    const next = parseHash(target);
    const current = parseHash(window.location.hash);
    if (routeToKey(current) === routeToKey(next)) return;
    window.location.hash = target;
  }, []);

  const value = useMemo(
    () => ({ route, navigate }),
    [route, navigate],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}

interface LinkProps {
  to: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  onNavigate?: () => void;
  ref?: Ref<HTMLAnchorElement>;
  id?: string;
  style?: React.CSSProperties;
  tabIndex?: number;
  ariaCurrent?: "page" | "step" | "location" | "date" | "time" | "true" | false;
}

/** Hash-based SPA link — keeps the whole experience on the single / route. */
export function Link({
  to,
  children,
  className,
  ariaLabel,
  onNavigate,
  ref,
  id,
  style,
  tabIndex,
  ariaCurrent,
}: LinkProps) {
  const { navigate } = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate?.();
    navigate(to);
  };
  return (
    <a
      href={`#${to}`}
      onClick={handle}
      className={className}
      aria-label={ariaLabel}
      aria-current={ariaCurrent || undefined}
      ref={ref}
      id={id}
      style={style}
      tabIndex={tabIndex}
    >
      {children}
    </a>
  );
}
