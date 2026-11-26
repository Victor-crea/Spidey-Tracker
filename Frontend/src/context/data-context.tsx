import { createContext, useContext, type ReactNode } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { storeOptions } from "@/services/store";
import type { Store } from "@/types";
const DataContext = createContext<{
  data: Store;
  update: (fn: (previous: Store) => Store) => void;
} | null>(null);
export function DataProvider({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(storeOptions);
  const client = useQueryClient();
  return (
    <DataContext.Provider
      value={{
        data,
        update: (fn) =>
          client.setQueryData(storeOptions.queryKey, (previous) => fn(previous ?? data)),
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
export function useData() {
  const value = useContext(DataContext);
  if (!value) throw new Error("DataProvider required");
  return value;
}
