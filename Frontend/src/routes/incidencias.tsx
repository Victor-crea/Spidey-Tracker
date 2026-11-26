import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/incidents/dashboard";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/incidencias")({
  validateSearch: parseFilters,
  head: () => pageHead("Alertas", "Búsqueda, tabla y CRUD de alertas arácnidas."),
  component: () => <Dashboard view="incidents" />,
});
