import { useMemo, useState } from "react";
import { useExit } from "@/lib/exit/store";
import { overviewData } from "@/lib/exit/overview";

export function useOverviewData() {
  const state = useExit();
  const [query, setQuery] = useState("");
  const [months, setMonths] = useState<3 | 6 | 12>(6);
  const data = useMemo(
    () => overviewData(state, months, query, new Date()),
    [state, months, query],
  );
  return { ...data, query, setQuery, months, setMonths };
}
