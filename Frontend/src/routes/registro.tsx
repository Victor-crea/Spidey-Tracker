import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/features/auth/auth-page";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/registro")({
  validateSearch: parseFilters,
  head: () => pageHead("Crear cuenta", "Únete al equipo de Spidey Tracker."),
  component: () => <AuthPage mode="register" />,
});
