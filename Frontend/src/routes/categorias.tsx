import { createFileRoute } from "@tanstack/react-router";
import { CatalogPage } from "@/features/catalogs/catalog-page";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/categorias")({
  validateSearch: parseFilters,
  head: () => pageHead("Tipos de amenaza", "Administra los tipos de amenaza de Spidey Tracker."),
  component: () => <CatalogPage kind="categories" />,
});
