import { createFileRoute } from "@tanstack/react-router";
import { CatalogPage } from "@/features/catalogs/catalog-page";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/prioridades")({
  validateSearch: parseFilters,
  head: () => pageHead("Sentido arácnido", "Niveles de sentido arácnido para priorizar alertas."),
  component: () => <CatalogPage kind="priorities" />,
});
