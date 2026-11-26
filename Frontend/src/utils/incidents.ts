import { z } from "zod";
import type { Filters, Incident } from "@/types";
export const incidentSchema = z.object({
  name: z.string().trim().min(3, "Escribe al menos 3 caracteres").max(120),
  description: z.string().trim().min(10, "Escribe al menos 10 caracteres").max(1000),
  category: z.string().min(1, "Selecciona una categoría"),
  priority: z.string().min(1),
  villain: z.string(),
  status: z.enum(["Detectada", "En persecución", "Neutralizada"]),
  user: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});
export type IncidentInput = z.infer<typeof incidentSchema>;
export function filterIncidents(rows: Incident[], f: Filters) {
  return rows.filter(
    (i) =>
      (!f.q || i.name.toLocaleLowerCase("es").includes(f.q.toLocaleLowerCase("es"))) &&
      (!f.category || i.category === f.category) &&
      (!f.status || i.status === f.status) &&
      (!f.priority || i.priority === f.priority) &&
      (!f.villain || i.villain === f.villain) &&
      (!f.user || i.user === f.user) &&
      (!f.date || i.date === f.date),
  );
}
export function parseFilters(raw: Record<string, unknown>): Filters {
  const schema = z.object({
    q: z.string().max(120).optional(),
    category: z.string().optional(),
    status: z.string().optional(),
    priority: z.string().optional(),
    villain: z.string().optional(),
    user: z.string().optional(),
    date: z.string().optional(),
    page: z.coerce.number().int().min(1).optional(),
  });
  const result = schema.safeParse(raw);
  return result.success ? result.data : {};
}
export function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T12:00:00Z"));
}
