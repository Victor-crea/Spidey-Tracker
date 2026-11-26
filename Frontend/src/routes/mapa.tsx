import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/incidents/dashboard";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/mapa")({
  validateSearch: parseFilters,
  head: () => pageHead("Mapa arácnido", "Mapa interactivo de alertas y zonas de patrulla."),
  component: () => <Dashboard view="map" />,
});
