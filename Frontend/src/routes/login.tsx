import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/features/auth/auth-page";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/login")({
  validateSearch: parseFilters,
  head: () => pageHead("Iniciar sesión", "Acceso a la base de mando de Spidey Tracker."),
  component: () => <AuthPage mode="login" />,
});
