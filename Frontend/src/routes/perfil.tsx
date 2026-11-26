import { createFileRoute } from "@tanstack/react-router";
import { ProfilePage } from "@/features/auth/profile-page";
import { pageHead } from "@/utils/metadata";
import { parseFilters } from "@/utils/incidents";
export const Route = createFileRoute("/perfil")({
  validateSearch: parseFilters,
  head: () => pageHead("Perfil", "Tu perfil de héroe."),
  component: () => <ProfilePage />,
});
