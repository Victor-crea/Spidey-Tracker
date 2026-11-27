import { useEffect, useRef, useState } from "react";
import { MapContainer, Marker, Popup, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import "@geoman-io/leaflet-geoman-free";
import * as maplibregl from "maplibre-gl";
import { maplibreGL } from "@maplibre/maplibre-gl-leaflet";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { Eye, Pencil, Trash2, LocateFixed, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { StatusBadge, PriorityLabel } from "@/components/geotracker/shared";
import { latLngsToPolygon, polygonToLatLngs } from "@/utils/geojson";
import { errorMessage } from "@/services/api";
import type { GeoPolygon, Incident, Store, Zone } from "@/types";
import { toast } from "sonner";
maplibregl.setWorkerUrl(workerUrl);
interface Props {
  incidents: Incident[];
  data: Store;
  onSelect: (i: Incident) => void;
  onEdit: (i: Incident) => void;
  onDelete: (i: Incident) => void;
  onInlineSave: (i: Incident) => Promise<void>;
  onZoneCreate: (name: string, geometry: GeoPolygon) => Promise<Zone>;
  onZoneDelete: (id: string) => Promise<void>;
  onMapClick: (lat: number, lng: number) => void;
  adding: boolean;
  drawing: boolean;
  drawZone: boolean;
  onDrawZoneEnd: () => void;
  focus: Incident | null;
  style: "dark" | "positron";
}
type ZoneLayer = L.Polygon & { zoneId?: string; zoneName?: string };
function Controls(props: Props) {
  const map = useMap();
  const [pending, setPending] = useState<ZoneLayer | null>(null);
  const [zoneName, setZoneName] = useState("");
  const zoneApi = useRef<{ finish: (l: ZoneLayer, name: string) => Promise<void> } | null>(null);
  const latest = useRef(props);
  latest.current = props;
  const base = useRef<L.Layer | null>(null);
  useEffect(() => {
    const layer = maplibreGL({ style: `https://tiles.openfreemap.org/styles/${props.style}` });
    layer.addTo(map);
    base.current = layer;
    return () => {
      layer.remove();
    };
  }, [map, props.style]);
  useEffect(() => {
    map.zoomControl.setPosition("topright");
    // Cada zona dibujada es un Polygon (los rectángulos también). Se guarda como GeoJSON [lng, lat].
    const drawn: ZoneLayer[] = [];
    const label = (layer: ZoneLayer) =>
      layer.bindTooltip(layer.zoneName ?? "Zona", {
        permanent: true,
        direction: "center",
        className: "zone-label",
      });
    const color = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
    const zoneStyle = { color, fillColor: color, fillOpacity: 0.12, weight: 2, dashArray: "6 4" };
    // Elimina la zona en el backend (MongoDB) y luego del mapa
    const deleteZone = async (layer: ZoneLayer) => {
      if (!layer.zoneId) return;
      try {
        await latest.current.onZoneDelete(layer.zoneId);
        layer.remove();
        toast.success("Zona eliminada");
      } catch (error) {
        toast.error(errorMessage(error, "No se pudo eliminar la zona"));
      }
    };
    const attach = (layer: ZoneLayer) => {
      label(layer);
      layer.on("click", () => {
        if (map.pm.globalRemovalModeEnabled() || map.pm.globalDrawModeEnabled()) return;
        const box = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = layer.zoneName ?? "Zona";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "zone-delete";
        btn.textContent = "Eliminar zona";
        btn.onclick = () => {
          layer.closePopup();
          void deleteZone(layer);
        };
        box.append(title, document.createElement("br"), btn);
        layer.bindPopup(box).openPopup();
      });
      drawn.push(layer);
    };
    // Las zonas guardadas en MongoDB se cargan de nuevo al abrir la aplicación y permanecen hasta eliminarlas.
    for (const z of latest.current.data.zones) {
      const layer: ZoneLayer = L.polygon(polygonToLatLngs(z), zoneStyle);
      layer.zoneId = z.id;
      layer.zoneName = z.name;
      layer.addTo(map);
      attach(layer);
    }
    zoneApi.current = {
      finish: async (layer, name) => {
        try {
          const ring = layer.getLatLngs()[0] as L.LatLng[];
          const saved = await latest.current.onZoneCreate(name, latLngsToPolygon(ring));
          layer.zoneId = saved.id;
          layer.zoneName = saved.name;
          attach(layer);
          toast.success("Zona guardada");
        } catch (error) {
          layer.remove();
          toast.error(errorMessage(error, "No se pudo guardar la zona"));
        }
      },
    };
    map.pm.setGlobalOptions({ pathOptions: zoneStyle });
    map.pm.setLang("es");
    const create = (event: L.LeafletEvent) => {
      const layer = (event as L.LeafletEvent & { layer: ZoneLayer }).layer;
      setZoneName("");
      setPending(layer); // se pide el nombre en un diálogo antes de guardar
    };
    const drawEnd = () => latest.current.onDrawZoneEnd();
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && map.pm.globalDrawModeEnabled()) map.pm.disableDraw();
    };
    map.on("pm:drawend", drawEnd);
    window.addEventListener("keydown", escape);
    // Borrado con la herramienta de la barra (modo eliminar): se confirma en el backend; si falla, la zona vuelve
    const remove = (event: L.LeafletEvent) => {
      const layer = (event as L.LeafletEvent & { layer: ZoneLayer }).layer;
      if (!layer.zoneId) return;
      void (async () => {
        try {
          await latest.current.onZoneDelete(layer.zoneId as string);
          toast.success("Zona eliminada");
        } catch (error) {
          layer.addTo(map);
          toast.error(errorMessage(error, "No se pudo eliminar la zona"));
        }
      })();
    };
    const click = (e: L.LeafletMouseEvent) => {
      if (latest.current.adding && !map.pm.globalDrawModeEnabled())
        latest.current.onMapClick(e.latlng.lat, e.latlng.lng);
    };
    map.on("pm:create", create);
    map.on("pm:remove", remove);
    map.on("click", click);
    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(map.getContainer());
    return () => {
      resize.disconnect();
      map.off("pm:create", create);
      map.off("pm:drawend", drawEnd);
      window.removeEventListener("keydown", escape);
      drawn.forEach((l) => l.remove());
      map.off("pm:remove", remove);
      map.off("click", click);
      map.pm.removeControls();
    };
  }, [map]);
  useEffect(() => {
    if (props.drawing)
      map.pm.addControls({
        position: "topright",
        drawMarker: false,
        drawCircleMarker: false,
        drawPolyline: false,
        drawText: false,
        cutPolygon: false,
        rotateMode: false,
        dragMode: false,
        drawPolygon: true,
        drawRectangle: true,
        drawCircle: false,
        editMode: false,
        removalMode: true,
      });
    else {
      map.pm.removeControls();
      map.pm.disableDraw();
      map.pm.disableGlobalEditMode();
      map.pm.disableGlobalRemovalMode();
    }
  }, [map, props.drawing]);
  useEffect(() => {
    if (props.drawZone) {
      const color = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
      map.pm.enableDraw("Polygon", {
        allowSelfIntersection: false,
        snappable: false,
        pathOptions: { color, fillColor: color, fillOpacity: 0.12, weight: 2, dashArray: "6 4" },
      });
    } else if (map.pm.globalDrawModeEnabled()) map.pm.disableDraw();
  }, [map, props.drawZone]);
  useEffect(() => {
    if (props.focus) map.flyTo([props.focus.lat, props.focus.lng], 16, { duration: 1 });
  }, [map, props.focus]);
  const locate = () => {
    if (!navigator.geolocation) {
      toast.error("La ubicación no está disponible");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => {
        map.flyTo([p.coords.latitude, p.coords.longitude], 15);
        L.circleMarker([p.coords.latitude, p.coords.longitude], {
          radius: 7,
          color: getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
          pmIgnore: true,
        })
          .addTo(map)
          .bindPopup("Tu ubicación")
          .openPopup();
      },
      () => toast.error("No se pudo obtener tu ubicación. Revisa los permisos del navegador."),
    );
  };
  const confirmName = () => {
    const name = zoneName.trim();
    if (!pending || name.length < 2) return;
    void zoneApi.current?.finish(pending, name);
    setPending(null);
  };
  const cancelName = () => {
    pending?.remove();
    setPending(null);
    toast.error("Zona descartada: necesita un nombre");
  };
  return (
    <div className="absolute right-3 bottom-[82px] z-[700]">
      <Dialog open={Boolean(pending)} onOpenChange={(open) => !open && cancelName()}>
        <DialogContent>
          <DialogTitle>Nombre de la zona</DialogTitle>
          <DialogDescription>
            Asigna un nombre al territorio que acabas de trazar.
          </DialogDescription>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              confirmName();
            }}
          >
            <Input
              autoFocus
              aria-label="Nombre de la zona"
              placeholder="Ej. Territorio de Spidey"
              maxLength={60}
              value={zoneName}
              onChange={(e) => setZoneName(e.target.value)}
            />
            <div className="modal-actions">
              <Button type="button" variant="outline" onClick={cancelName}>
                Cancelar
              </Button>
              <Button type="submit" disabled={zoneName.trim().length < 2}>
                Guardar zona
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Button
        size="icon"
        variant="secondary"
        title="Mi ubicación"
        aria-label="Mi ubicación"
        onClick={locate}
      >
        <LocateFixed />
      </Button>
    </div>
  );
}
const SPIDER_SVG =
  '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><ellipse cx="12" cy="14" rx="3" ry="3.6" stroke="none"/><circle cx="12" cy="8.6" r="1.9" stroke="none"/><path fill="none" d="M9.4 12.4 4.5 8.5 2.5 9.5M9.1 14 3 14.2 2 16.5M9.5 15.8 5.5 19.6 5 21.5M14.6 12.4l4.9-3.9 2 1M14.9 14l6.1.2 1 2.3M14.5 15.8l4 3.8.5 1.9"/></svg>';
/** Popup con edición en el mismo popup (nombre, descripción y categoría). */
function PopupBody({
  incident,
  data,
  onSelect,
  onInlineSave,
  onDelete,
}: {
  incident: Incident;
  data: Store;
  onSelect: (i: Incident) => void;
  onInlineSave: (i: Incident) => Promise<void>;
  onDelete: (i: Incident) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(incident.name);
  const [description, setDescription] = useState(incident.description);
  const [category, setCategory] = useState(incident.category);
  const cat = data.categories.find((c) => c.id === incident.category);
  const priority = data.priorities.find((p) => p.id === incident.priority);
  const villain = data.villains.find((v) => v.id === incident.villain);
  const save = async () => {
    setBusy(true);
    try {
      await onInlineSave({ ...incident, name, description, category });
      setEditing(false);
    } catch {
      /* el error del servidor ya se mostró; se queda en modo edición */
    } finally {
      setBusy(false);
    }
  };
  if (editing)
    return (
      <div className="popup-edit">
        <small className="font-mono text-primary">MODO EDICIÓN</small>
        <input
          aria-label="Nombre de la alerta"
          value={name}
          maxLength={120}
          onChange={(e) => setName(e.target.value)}
        />
        <textarea
          aria-label="Descripción de la alerta"
          rows={3}
          maxLength={1000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <select
          aria-label="Categoría de la alerta"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="flex justify-between gap-1">
          <Button size="sm" disabled={busy} onClick={() => void save()}>
            <Save />
            Guardar
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
            <X />
            Cancelar
          </Button>
        </div>
      </div>
    );
  return (
    <>
      <small className="font-mono text-primary">{cat?.name}</small>
      <h3>{incident.name}</h3>
      <p>{incident.description}</p>
      <div className="mb-3 flex items-center justify-between">
        <StatusBadge status={incident.status} />
        <PriorityLabel name={priority?.name ?? "Sin prioridad"} color={priority?.color ?? "cyan"} />
      </div>
      {villain && <p>Villano: {villain.name}</p>}
      <div className="flex justify-between gap-1">
        <Button size="sm" variant="secondary" onClick={() => onSelect(incident)}>
          <Eye />
          Detalles
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label={`Editar ${incident.name}`}
          onClick={() => setEditing(true)}
        >
          <Pencil />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          aria-label={`Eliminar ${incident.name}`}
          onClick={() => onDelete(incident)}
        >
          <Trash2 />
        </Button>
      </div>
    </>
  );
}
export default function IncidentMap(props: Props) {
  return (
    <MapContainer
      center={[40.7484, -73.9857]}
      zoom={12}
      minZoom={3}
      maxZoom={19}
      zoomControl
      scrollWheelZoom
    >
      <Controls {...props} />
      {props.incidents.map((i) => {
        const priority = props.data.priorities.find((p) => p.id === i.priority);
        const critical = i.priority === "pri-1" && i.status !== "Neutralizada";
        const color =
          i.status === "Neutralizada" ? "green" : i.status === "En persecución" ? "blue" : "red";
        const icon = L.divIcon({
          className: "marker-wrap",
          html: `<div class="spidey-pin tone-${color} ${critical ? "geo-marker-critical" : ""}"><span>${SPIDER_SVG}</span></div>`,
          iconSize: [34, 44],
          iconAnchor: [17, 42],
          popupAnchor: [0, -38],
          tooltipAnchor: [0, -38],
        });
        return (
          <Marker
            key={i.id}
            position={[i.lat, i.lng]}
            icon={icon}
            pmIgnore
            draggable={false}
            eventHandlers={{ click: () => props.onSelect(i) }}
          >
            <Tooltip direction="top" offset={[0, -4]}>
              {i.name}
            </Tooltip>
            <Popup>
              <PopupBody
                incident={i}
                data={props.data}
                onSelect={props.onSelect}
                onInlineSave={props.onInlineSave}
                onDelete={props.onDelete}
              />
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
