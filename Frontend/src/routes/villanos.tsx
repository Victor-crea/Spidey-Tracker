import { createFileRoute } from "@tanstack/react-router";
import { CatalogPage } from "@/features/catalogs/catalog-page";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/villanos")({
  validateSearch: parseFilters,
  head: () => pageHead("Villanos", "Galería de villanos y su relación con las alertas arácnidas."),
  component: () => <CatalogPage kind="villains" />,
});
