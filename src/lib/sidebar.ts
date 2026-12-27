const COOKIE = 'sidebar-collapsed';
const listeners = new Set<() => void>();

export const subscribeToSidebar = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const isSidebarCollapsed = () => document.cookie.includes(`${COOKIE}=1`);

export const setSidebarCollapsed = (collapsed: boolean) => {
  document.cookie = `${COOKIE}=${collapsed ? '1' : '0'}; path=/; max-age=31536000; samesite=lax`;
  listeners.forEach((listener) => listener());
};

/** Runs as the first child of .shell, before anything is drawn, so a collapsed sidebar never flashes open. */
export const SIDEBAR_SCRIPT = `if(document.cookie.includes('${COOKIE}=1'))document.currentScript.parentElement.dataset.collapsed='true'`;
