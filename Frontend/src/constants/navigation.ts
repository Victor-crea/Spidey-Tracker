import { LayoutDashboard, Map, Radio, Layers, Flag, Users, UserRound, Skull } from "lucide-react";
export const navigation = [
  { to: "/", label: "Base de Mando", icon: LayoutDashboard },
  { to: "/mapa", label: "Mapa Arácnido", icon: Map },
  { to: "/incidencias", label: "Alertas", icon: Radio },
  { to: "/categorias", label: "Amenazas", icon: Layers },
  { to: "/prioridades", label: "Sentido Arácnido", icon: Flag },
  { to: "/villanos", label: "Villanos", icon: Skull },
  { to: "/usuarios", label: "Aliados", icon: Users },
  { to: "/perfil", label: "Perfil", icon: UserRound },
] as const;
