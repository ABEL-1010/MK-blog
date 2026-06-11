import { useEffect, useState } from "react";

/**
 * Returns true only after the first client render. Use it to avoid hydration
 * mismatches for anything that differs between server and client (theme,
 * auth/session state).
 */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
