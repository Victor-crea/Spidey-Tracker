import type { Zone } from "@/types";
// GeoJSON Polygon: anillo cerrado y siempre en orden [longitud, latitud].
export const zones: Zone[] = [
  {
    id: "zone-1",
    name: "Territorio de Spidey: Midtown",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [-73.9965, 40.7485],
          [-73.9735, 40.7485],
          [-73.9735, 40.7625],
          [-73.9965, 40.7625],
          [-73.9965, 40.7485],
        ],
      ],
    },
  },
];
