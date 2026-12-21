import { useCallback, useState } from "react";

// The original syncs press counts across visitors over socket.io. This static site has no
// server, so counts stay in this browser and the shared counter stays hidden.
export function useKeyboardCounts() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const recordPress = useCallback((skill: string) => {
    setCounts((previous) => ({ ...previous, [skill]: (previous[skill] ?? 0) + 1 }));
  }, []);
  return { counts, total: Object.values(counts).reduce((sum, count) => sum + count, 0), available: false, recordPress };
}
