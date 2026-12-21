import { useEffect, useSyncExternalStore } from "react";

// Shared loading flag: the 3D keyboard calls bypassLoading() once it has loaded (or failed).
let loading = true;
const listeners = new Set<() => void>();
const set = (next: boolean) => {
  if (loading === next) return;
  loading = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function usePreloader() {
  const isLoading = useSyncExternalStore(subscribe, () => loading);
  return { isLoading, bypassLoading: () => set(false) };
}

export function Preloader() {
  const { isLoading, bypassLoading } = usePreloader();
  useEffect(() => {
    // never keep visitors waiting on a slow or missing GPU
    const t = window.setTimeout(bypassLoading, 9000);
    return () => window.clearTimeout(t);
  }, [bypassLoading]);
  return (
    <div
      aria-hidden={!isLoading}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-primary transition-opacity duration-700 ${
        isLoading ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="h-14 w-14 animate-spin rounded-full border-4 border-[#915EFF] border-t-transparent" />
      <p className="text-secondary text-sm uppercase tracking-[0.3em]">Loading Rudra's world</p>
    </div>
  );
}
