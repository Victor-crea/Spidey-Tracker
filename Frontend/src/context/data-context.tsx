import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { emptyStore, storeOptions } from "@/services/store";
import { getToken, subscribeSession } from "@/context/session";
import type { Store } from "@/types";

const DataContext = createContext<{
  data: Store;
  update: (fn: (previous: Store) => Store) => void;
  loading: boolean;
  error: boolean;
  reload: () => void;
} | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  // El token solo existe en el navegador: en el servidor (SSR) siempre es null y no se pide nada.
  const token = useSyncExternalStore(subscribeSession, getToken, () => null);
  const query = useQuery({ ...storeOptions, enabled: Boolean(token) });
  const data = query.data ?? emptyStore;

  // Al cerrar sesión se borra todo lo cargado para que el siguiente usuario no vea datos ajenos
  useEffect(() => {
    if (!token) {
      client.removeQueries({ queryKey: ["geotracker"] });
      client.removeQueries({ queryKey: ["incidents"] });
    }
  }, [token, client]);

  return (
    <DataContext.Provider
      value={{
        data,
        update: (fn) => {
          const previous = client.getQueryData(storeOptions.queryKey) ?? data;
          const next = fn(previous);
          client.setQueryData(storeOptions.queryKey, next);
          // Si cambiaron las alertas, se vuelve a pedir la lista filtrada al backend
          if (next.incidents !== previous.incidents) {
            void client.invalidateQueries({ queryKey: ["incidents"] });
          }
        },
        loading: Boolean(token) && query.isPending,
        error: query.isError,
        reload: () => void query.refetch(),
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const value = useContext(DataContext);
  if (!value) throw new Error("DataProvider required");
  return value;
}
