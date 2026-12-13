import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { stripBase, withBase } from '../config/site';

interface RouterContextValue {
  pathname: string;
  search: string;
  navigate: (to: string, options?: { replace?: boolean }) => void;
  basePath?: string;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: '/',
  search: '',
  navigate: () => {},
});

function normalizeRoutePath(path: string): string {
  if (!path || path === '/') return '/';
  const cleaned = path.startsWith('/') ? path : `/${path}`;
  return cleaned.length > 1 && cleaned.endsWith('/') ? cleaned.slice(0, -1) : cleaned;
}

function getCurrentBrowserRoute(explicitBase?: string): { pathname: string; search: string } {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }
  const stripped = stripBase(window.location.pathname, explicitBase);
  return {
    pathname: normalizeRoutePath(stripped),
    search: window.location.search || '',
  };
}

export function RouterProvider({
  children,
  initialPath,
  initialSearch = '',
  basePath,
}: {
  children: React.ReactNode;
  initialPath?: string;
  initialSearch?: string;
  basePath?: string;
}) {
  const [route, setRoute] = useState<{ pathname: string; search: string }>(() => {
    if (initialPath !== undefined) {
      return { pathname: normalizeRoutePath(initialPath), search: initialSearch };
    }
    return getCurrentBrowserRoute(basePath);
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setRoute(getCurrentBrowserRoute(basePath));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [basePath]);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean }) => {
      if (typeof window === 'undefined') return;

      const [pathAndQuery, hash] = to.split('#');
      const [rawPath, rawQuery] = pathAndQuery.split('?');
      const nextNormalizedPath = normalizeRoutePath(rawPath || '/');
      const nextSearch = rawQuery ? `?${rawQuery}` : '';
      const targetUrl =
        withBase(nextNormalizedPath === '/' ? '/' : `${nextNormalizedPath}/`, basePath) +
        nextSearch +
        (hash ? `#${hash}` : '');

      if (options?.replace) {
        window.history.replaceState({}, '', targetUrl);
      } else {
        window.history.pushState({}, '', targetUrl);
      }

      setRoute({ pathname: nextNormalizedPath, search: nextSearch });

      if (hash) {
        requestAnimationFrame(() => {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [basePath]
  );

  const value = useMemo(
    () => ({
      pathname: route.pathname,
      search: route.search,
      navigate,
      basePath,
    }),
    [route.pathname, route.search, navigate, basePath]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  return useContext(RouterContext);
}

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate, basePath } = useRouter();

  const [pathAndQuery, hash] = to.split('#');
  const [rawPath, rawQuery] = pathAndQuery.split('?');
  const normalized = normalizeRoutePath(rawPath || '/');
  const href =
    withBase(normalized === '/' ? '/' : `${normalized}/`, basePath) +
    (rawQuery ? `?${rawQuery}` : '') +
    (hash ? `#${hash}` : '');

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
