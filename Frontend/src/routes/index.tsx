import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/incidents/dashboard";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/")({
  validateSearch: parseFilters,
  head: () =>
    pageHead(
      "Base de mando",
      "Base de mando de Spidey Tracker: alertas, mapa interactivo y seguimiento geográfico.",
    ),
  component: () => <Dashboard />,
});
