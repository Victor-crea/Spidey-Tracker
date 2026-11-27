import { api } from "./api";
import { fromApiCatalog } from "./adapters";

type Catalog = { id: string; name: string; description: string; color: string };
type Draft<T extends Catalog> = Omit<T, "id"> & { id?: string };

/** CRUD de categorías, prioridades y villanos contra /api/<path>. */
export function createCatalogService<T extends Catalog>(path: string) {
  return {
    list: async () => (await api.get<T[]>(path)).data.map(fromApiCatalog),
    /** Sin id crea (POST); con id edita (PUT). Devuelve el registro guardado por el servidor. */
    save: async (row: Draft<T>) => {
      const { id, name, description, color } = row;
      const body = { name, description, color };
      const { data } = id ? await api.put<T>(`${path}/${id}`, body) : await api.post<T>(path, body);
      return fromApiCatalog(data);
    },
    remove: async (id: string) => {
      await api.delete(`${path}/${id}`);
      return { id };
    },
  };
}
