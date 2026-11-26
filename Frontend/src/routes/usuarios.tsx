import { createFileRoute } from "@tanstack/react-router";
import { UsersPage } from "@/features/catalogs/users-page";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/usuarios")({
  validateSearch: parseFilters,
  head: () => pageHead("Aliados", "Equipo de aliados arácnidos y sus accesos."),
  component: () => <UsersPage />,
});
