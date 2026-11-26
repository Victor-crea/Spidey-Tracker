import type { Priority } from "@/types";
export const priorities: Priority[] = [
  {
    id: "pri-1",
    name: "Hormigueo extremo",
    description: "El sentido arácnido grita: actuar ya",
    color: "red",
  },
  { id: "pri-2", name: "Amenaza alta", description: "Intervención preferente", color: "amber" },
  { id: "pri-3", name: "Amenaza media", description: "Patrullaje regular", color: "cyan" },
  { id: "pri-4", name: "Vecino amigable", description: "Atención programada", color: "green" },
];
