import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const SidebarContext = createContext({ collapsed: false, toggle: () => {} });
const STORAGE_KEY = "exit.sidebar.collapsed";

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(STORAGE_KEY) === "true");
    } catch {
      /* Storage may be blocked. */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, String(collapsed));
    } catch {
      /* Keep the in-memory preference. */
    }
  }, [collapsed, ready]);
  return (
    <SidebarContext.Provider value={{ collapsed, toggle: () => setCollapsed((value) => !value) }}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebarState() {
  return useContext(SidebarContext);
}
