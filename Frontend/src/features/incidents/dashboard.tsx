import { lazy, Suspense, useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ClientOnly, useSearch, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Plus,
  CalendarDays,
  MapPin,
  SlidersHorizontal,
  Search,
  X,
  Layers,
  ChevronDown,
  Maximize2,
  Minimize2,
  ListFilter,
  Download,
  Eye,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Radio,
  Crosshair,
  Activity,
  LocateFixed,
  PenTool,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AppShell } from "@/components/geotracker/app-shell";
import {
  PageHeading,
  StatsCard,
  StatusBadge,
  CategoryIcon,
  PriorityLabel,
  ConfirmDialog,
} from "@/components/geotracker/shared";
import { useData } from "@/context/data-context";
import { formatDate } from "@/utils/incidents";
import { incidentService } from "@/services/incidentService";
import { zoneService } from "@/services/zoneService";
import { errorMessage } from "@/services/api";
import type { GeoPolygon } from "@/types";
import { IncidentForm } from "./incident-form";
import { IncidentDrawer } from "./incident-drawer";
import type { Incident, Filters } from "@/types";
import { toast } from "sonner";
const IncidentMap = lazy(() => import("@/features/map/incident-map"));
export function Dashboard({ view = "dashboard" }: { view?: "dashboard" | "map" | "incidents" }) {
  const { data, update } = useData();
  const search = useSearch({ strict: false });
  const filters: Filters = search;
  const navigate = useNavigate();
  const setFilter = (key: keyof Filters, value: string | number) => {
    void navigate({
      to: ".",
      search: (prev) => ({
        ...prev,
        [key]: value || undefined,
        page: key === "page" ? Number(value) : 1,
      }),
      resetScroll: false,
    });
  };
  const [filterVisible, setFilterVisible] = useState(true);
  const [extra, setExtra] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [drawZone, setDrawZone] = useState(false);
  const [style, setStyle] = useState<"dark" | "positron">("dark");
  const [expanded, setExpanded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [coordinates, setCoordinates] = useState<[number, number] | undefined>();
  const [form, setForm] = useState<Incident | null | undefined>();
  const [selected, setSelected] = useState<Incident | null>(null);
  const [focused, setFocused] = useState<Incident | null>(null);
  const [deleting, setDeleting] = useState<Incident | null>(null);
  const [busy, setBusy] = useState(false);
  // Búsqueda y filtros: se resuelven en el BACKEND (?search=&category=&...) y se reflejan en mapa y tabla
  const [debouncedQ, setDebouncedQ] = useState(filters.q);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQ(filters.q), 300);
    return () => window.clearTimeout(timer);
  }, [filters.q]);
  const { page: _page, ...serverFilters } = filters;
  const incidentsQuery = useQuery({
    queryKey: ["incidents", { ...serverFilters, q: debouncedQ }],
    queryFn: () => incidentService.list({ ...serverFilters, q: debouncedQ }),
    placeholderData: keepPreviousData,
  });
  const filtered = incidentsQuery.data ?? data.incidents;
  const page = Math.max(1, Math.min(search.page ?? 1, Math.ceil(filtered.length / 5) || 1));
  const pages = Math.ceil(filtered.length / 5) || 1;
  const visible =
    view === "incidents"
      ? filtered.slice((page - 1) * 5, page * 5)
      : filtered.slice((page - 1) * 5, page * 5);
  const activeCount = Object.entries(filters).filter(([k, v]) => k !== "page" && Boolean(v)).length;
  const clearFilters = () => void navigate({ to: ".", search: {}, resetScroll: false });
  const select = (incident: Incident) => setSelected(incident);
  const edit = (incident: Incident) => {
    setSelected(null);
    setCoordinates(undefined);
    setForm(incident);
  };
  const create = () => {
    setCoordinates(undefined);
    setForm(null);
  };
  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await incidentService.remove(deleting.id);
      update((s) => ({ ...s, incidents: s.incidents.filter((i) => i.id !== deleting.id) }));
      if (selected?.id === deleting.id) setSelected(null);
      setDeleting(null);
      toast.success("Alerta eliminada");
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo eliminar la alerta"));
    } finally {
      setBusy(false);
    }
  };
  const saveInline = async (row: Incident) => {
    try {
      const saved = await incidentService.update(row);
      update((s) => ({
        ...s,
        incidents: s.incidents.map((i) => (i.id === saved.id ? saved : i)),
      }));
      toast.success("Alerta actualizada");
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo actualizar la alerta"));
      throw error; // el popup se queda en modo edición
    }
  };
  const createZone = async (name: string, geometry: GeoPolygon) => {
    const saved = await zoneService.create({ name, geometry });
    update((s) => ({ ...s, zones: [...s.zones, saved] }));
    return saved;
  };
  const deleteZone = async (id: string) => {
    await zoneService.remove(id);
    update((s) => ({ ...s, zones: s.zones.filter((z) => z.id !== id) }));
  };
  const exportCsv = () => {
    const header = [
      "ID",
      "Nombre",
      "Descripción",
      "Categoría",
      "Villano",
      "Estado",
      "Prioridad",
      "Usuario",
      "Fecha",
      "Latitud",
      "Longitud",
    ];
    const rows = filtered.map((i) => [
      i.id,
      i.name,
      i.description,
      data.categories.find((c) => c.id === i.category)?.name ?? "",
      data.villains.find((v) => v.id === i.villain)?.name ?? "",
      i.status,
      data.priorities.find((p) => p.id === i.priority)?.name ?? "",
      data.users.find((u) => u.id === i.user)?.name ?? "",
      i.date,
      String(i.lat),
      String(i.lng),
    ]);
    const csv =
      "\uFEFF" +
      [header, ...rows]
        .map((row) => row.map((v) => '"' + v.replace(/"/g, '""') + '"').join(","))
        .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "spidey-alertas.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Alertas exportadas");
  };
  const stats = [
    { label: "ALERTAS TOTALES", value: data.incidents.length, color: "cyan" },
    {
      label: "DETECTADAS",
      value: data.incidents.filter((i) => i.status === "Detectada").length,
      color: "red",
    },
    {
      label: "EN PERSECUCIÓN",
      value: data.incidents.filter((i) => i.status === "En persecución").length,
      color: "blue",
    },
    {
      label: "NEUTRALIZADAS",
      value: data.incidents.filter((i) => i.status === "Neutralizada").length,
      color: "green",
    },
    { label: "TIPOS DE AMENAZA", value: data.categories.length, color: "cyan" },
    { label: "ALIADOS", value: data.users.length, color: "blue" },
  ];
  const filterPanel = (
    <div className={`map-filter ${!filterVisible ? "hidden-mobile hidden" : ""}`}>
      <div className="filter-title">
        <span>
          <SlidersHorizontal />
          Filtros de alertas
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5"
          aria-label="Ocultar filtros"
          onClick={() => setFilterVisible(false)}
        >
          <X />
        </Button>
      </div>
      <div className="search-input">
        <Search />
        <Input
          value={filters.q ?? ""}
          maxLength={120}
          onChange={(e) => setFilter("q", e.target.value)}
          placeholder="Buscar alerta…"
          aria-label="Buscar alerta"
          className="h-9 text-[11px]"
        />
      </div>
      <label className="filter-field" htmlFor="filter-category">
        Categoría
      </label>
      <select
        id="filter-category"
        value={filters.category ?? ""}
        onChange={(e) => setFilter("category", e.target.value)}
      >
        <option value="">Todas las categorías</option>
        {data.categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <div className="filter-row">
        <div>
          <label className="filter-field" htmlFor="filter-status">
            Estado
          </label>
          <select
            id="filter-status"
            value={filters.status ?? ""}
            onChange={(e) => setFilter("status", e.target.value)}
          >
            <option value="">Todos</option>
            <option>Detectada</option>
            <option>En persecución</option>
            <option>Neutralizada</option>
          </select>
        </div>
        <div>
          <label className="filter-field" htmlFor="filter-priority">
            Prioridad
          </label>
          <select
            id="filter-priority"
            value={filters.priority ?? ""}
            onChange={(e) => setFilter("priority", e.target.value)}
          >
            <option value="">Todas</option>
            {data.priorities.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Button
        variant="ghost"
        className="mt-2 h-7 w-full justify-between px-0 text-[10px] text-muted-foreground"
        onClick={() => setExtra(!extra)}
      >
        Más filtros <ChevronDown size={11} />
      </Button>
      {extra && (
        <div className="filter-extra">
          <label className="filter-field" htmlFor="filter-villain">
            Villano
          </label>
          <select
            id="filter-villain"
            value={filters.villain ?? ""}
            onChange={(e) => setFilter("villain", e.target.value)}
          >
            <option value="">Todos los villanos</option>
            {data.villains.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <label className="filter-field" htmlFor="filter-user">
            Héroe a cargo
          </label>
          <select
            id="filter-user"
            value={filters.user ?? ""}
            onChange={(e) => setFilter("user", e.target.value)}
          >
            <option value="">Todos los usuarios</option>
            {data.users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          <label className="filter-field" htmlFor="filter-date">
            Fecha
          </label>
          <Input
            type="date"
            id="filter-date"
            value={filters.date ?? ""}
            onChange={(e) => setFilter("date", e.target.value)}
          />
        </div>
      )}
      <div className="filter-count">
        <span>
          <strong>{filtered.length}</strong> alertas visibles
        </span>
        <Button variant="link" className="h-4 p-0 text-[9px]" onClick={clearFilters}>
          Limpiar filtros
        </Button>
      </div>
    </div>
  );
  return (
    <AppShell>
      <motion.div
        className={view !== "incidents" ? "tracker-dashboard" : "tracker-incidents"}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <PageHeading
          eyebrow="PATRULLA EN VIVO / SECTOR NUEVA YORK"
          title={
            view === "map"
              ? "Mapa Arácnido"
              : view === "incidents"
                ? "Alertas"
                : "Base de mando de Spidey"
          }
          description={
            view === "dashboard"
              ? "Todas las amenazas de la ciudad, detectadas por tu sentido arácnido."
              : view === "map"
                ? "Monitorea alertas y los territorios que patrullas."
                : "Gestiona y da seguimiento a cada alerta arácnida."
          }
          actions={
            <>
              <span className="date-label">
                <CalendarDays size={13} />
                25 nov, 2026
              </span>
              <Button
                variant="tracker"
                onClick={create}
                className="h-9 text-xs"
                aria-label="Nueva alerta"
              >
                <Plus />
                NUEVA ALERTA
              </Button>
            </>
          }
        />
        {view !== "incidents" && (
          <section className="map-section">
            <div className="section-title">
              <h2>
                <MapPin />
                SPIDEY TRACKER <span className="count-badge">SEÑAL ACTIVA</span>
              </h2>
              <div className="section-tools">
                <small>NUEVA YORK, NY</small>
                <div className="mini-tabs">
                  <Button
                    variant={!drawing ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setDrawing(false)}
                  >
                    <MapPin />
                    Mapa
                  </Button>
                  <Button
                    variant={drawing ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setDrawing(true)}
                  >
                    <Layers />
                    Zonas
                  </Button>
                </div>
                <Button
                  variant={drawZone ? "tracker" : "secondary"}
                  size="sm"
                  aria-pressed={drawZone}
                  title="Dibujar una zona haciendo clic en el mapa"
                  onClick={() => {
                    setDrawZone(!drawZone);
                    setAdding(false);
                    setDrawing(false);
                  }}
                >
                  <PenTool />
                  {drawZone ? "Cancelar zona" : "Dibujar zona"}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  aria-label="Alternar filtros"
                  title="Filtros"
                  onClick={() => setFilterVisible(!filterVisible)}
                >
                  <SlidersHorizontal />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  aria-label="Cambiar estilo de mapa"
                  title="Cambiar estilo de mapa"
                  onClick={() => setStyle(style === "dark" ? "positron" : "dark")}
                >
                  <Layers />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  aria-label="Ampliar mapa"
                  title="Ampliar mapa"
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? <Minimize2 /> : <Maximize2 />}
                </Button>
              </div>
            </div>
            <div
              className={`map-workspace ${expanded || view === "map" ? "expanded" : ""} ${style === "dark" ? "map-navy" : ""}`}
            >
              {view === "dashboard" && (
                <div className="stats-grid hud-floating-stats">
                  {stats.map((s, i) => (
                    <StatsCard key={s.label} {...s} index={i} />
                  ))}
                </div>
              )}
              <ClientOnly
                fallback={
                  <div className="load-map">
                    <Skeleton className="h-full w-full" />
                  </div>
                }
              >
                <Suspense
                  fallback={
                    <div className="load-map">
                      <Crosshair className="loader-cross" />
                    </div>
                  }
                >
                  <IncidentMap
                    incidents={filtered}
                    data={data}
                    onSelect={select}
                    onEdit={edit}
                    onDelete={setDeleting}
                    onInlineSave={saveInline}
                    onZoneCreate={createZone}
                    onZoneDelete={deleteZone}
                    onMapClick={(lat, lng) => {
                      setCoordinates([lat, lng]);
                      setForm(null);
                      setAdding(false);
                    }}
                    adding={adding}
                    drawing={drawing}
                    drawZone={drawZone}
                    onDrawZoneEnd={() => setDrawZone(false)}
                    focus={focused}
                    style={style}
                  />
                </Suspense>
              </ClientOnly>
              <div className="map-scan" aria-hidden="true" />
              <div className="map-reticle" aria-hidden="true">
                <Crosshair />
              </div>
              <div className="radar-display" aria-hidden="true">
                <span />
                <Crosshair />
                <small>ESCANEANDO TELARAÑA</small>
              </div>
              {filterPanel}
              {drawZone && (
                <div className="zone-mode">
                  Haz clic para marcar vértices · clic en el primer punto para cerrar · Esc cancela
                </div>
              )}
              {adding && (
                <div className="zone-mode">
                  Haz clic en el mapa para marcar la alerta{" "}
                  <Button
                    size="icon"
                    className="h-5 w-5 ml-2"
                    variant="ghost"
                    aria-label="Cancelar ubicación"
                    onClick={() => setAdding(false)}
                  >
                    <X />
                  </Button>
                </div>
              )}
              <div className="map-label">
                <LocateFixed size={11} className="inline mr-2" />
                40.7484° N · 73.9857° W
              </div>
              <div className="map-legend">
                <span>
                  <i className="legend-dot tone-red" />
                  Detectada
                </span>
                <span>
                  <i className="legend-dot tone-blue" />
                  En persecución
                </span>
                <span>
                  <i className="legend-dot tone-green" />
                  Neutralizada
                </span>
              </div>
              <div className="map-floating">
                <Button
                  size="icon"
                  aria-label="Agregar marcador"
                  title="Agregar marcador"
                  onClick={() => {
                    setAdding(!adding);
                    setDrawing(false);
                    setDrawZone(false);
                  }}
                >
                  <Plus />
                </Button>
              </div>
            </div>
            <div className="map-footer">
              <span>
                <i className="status-dot" />
                {filtered.length} ALERTAS · {data.zones.length} ZONA
                {data.zones.length !== 1 ? "S" : ""} DE PATRULLA
              </span>
              <span>
                <Crosshair size={10} />
                SEÑAL ARÁCNIDA: ACTIVA
              </span>
            </div>
          </section>
        )}
        {view === "incidents" && (
          <div className="catalog-toolbar">
            <div className="search-input w-full max-w-sm">
              <Search />
              <Input
                aria-label="Buscar alerta"
                placeholder="Buscar alerta…"
                value={filters.q ?? ""}
                onChange={(e) => setFilter("q", e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <select
                aria-label="Filtrar estado"
                value={filters.status ?? ""}
                onChange={(e) => setFilter("status", e.target.value)}
              >
                <option value="">Todos los estados</option>
                <option>Detectada</option>
                <option>En persecución</option>
                <option>Neutralizada</option>
              </select>
              <Button variant="outline" onClick={exportCsv}>
                <Download />
                Exportar
              </Button>
            </div>
          </div>
        )}
        {view !== "map" && (
          <section className="table-section">
            <div className="section-title">
              <h2>
                <Radio />
                Alertas recientes<span className="count-badge">{filtered.length}</span>
              </h2>
              <div className="section-tools">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[10px] text-muted-foreground"
                  onClick={() => {
                    if (view === "incidents") {
                      void navigate({ to: "/mapa", search: filters });
                    } else {
                      setFilterVisible(!filterVisible);
                    }
                  }}
                >
                  <ListFilter />
                  Filtros{activeCount > 0 ? ` (${activeCount})` : ""}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-[10px] text-muted-foreground"
                  onClick={exportCsv}
                >
                  <Download />
                  Exportar
                </Button>
              </div>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ALERTA</th>
                    <th>DESCRIPCIÓN</th>
                    <th>CATEGORÍA</th>
                    <th>VILLANO</th>
                    <th>ESTADO</th>
                    <th>PRIORIDAD</th>
                    <th>HÉROE</th>
                    <th>FECHA</th>
                    <th>LATITUD</th>
                    <th>LONGITUD</th>
                    <th>ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((i) => {
                    const cat = data.categories.find((c) => c.id === i.category);
                    const pri = data.priorities.find((p) => p.id === i.priority);
                    const user = data.users.find((u) => u.id === i.user);
                    const villain = data.villains.find((v) => v.id === i.villain);
                    return (
                      <tr key={i.id}>
                        <td>
                          <div className="incident-cell">
                            <CategoryIcon category={cat} />
                            <div>
                              <span className="incident-name">{i.name}</span>
                            </div>
                          </div>
                        </td>
                        <td className="cell-description text-muted-foreground">{i.description}</td>
                        <td className="text-muted-foreground">{cat?.name ?? "Sin categoría"}</td>
                        <td className="text-muted-foreground">{villain?.name ?? "—"}</td>
                        <td>
                          <StatusBadge status={i.status} />
                        </td>
                        <td>
                          <PriorityLabel
                            name={pri?.name ?? "Sin prioridad"}
                            color={pri?.color ?? "cyan"}
                          />
                        </td>
                        <td>
                          <span className="table-user">
                            <span className="avatar">{user?.initials}</span>
                            {user?.name.split(" ")[0]} {user?.name.split(" ")[1]?.slice(0, 1)}.
                          </span>
                        </td>
                        <td className="text-muted-foreground">{formatDate(i.date)}</td>
                        <td className="text-muted-foreground">{i.lat.toFixed(5)}</td>
                        <td className="text-muted-foreground">{i.lng.toFixed(5)}</td>
                        <td>
                          <div className="table-actions">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Ver ${i.name}`}
                              title="Ver detalles"
                              onClick={() => select(i)}
                            >
                              <Eye />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Editar ${i.name}`}
                              title="Editar"
                              onClick={() => edit(i)}
                            >
                              <Pencil />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Eliminar ${i.name}`}
                              title="Eliminar"
                              onClick={() => setDeleting(i)}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!filtered.length && (
                <div className="empty-state">
                  <Search className="mx-auto mb-3" />
                  <p>No hay alertas con estos filtros.</p>
                  <Button variant="link" onClick={clearFilters}>
                    Limpiar filtros
                  </Button>
                </div>
              )}
            </div>
            <div className="table-bottom">
              <span>
                Mostrando {filtered.length ? (page - 1) * 5 + 1 : 0}–
                {Math.min(page * 5, filtered.length)} de {filtered.length} alertas
              </span>
              <div className="pagination">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Página anterior"
                  disabled={page === 1}
                  onClick={() => setFilter("page", page - 1)}
                >
                  <ChevronLeft />
                </Button>
                {Array.from({ length: pages }, (_, i) => (
                  <Button
                    key={i}
                    variant={page === i + 1 ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setFilter("page", i + 1)}
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Página siguiente"
                  disabled={page === pages}
                  onClick={() => setFilter("page", page + 1)}
                >
                  <ChevronRight />
                </Button>
              </div>
            </div>
          </section>
        )}
        {view === "dashboard" && (
          <div className="analytics-grid">
            <section className="analytics-band">
              <div className="flex justify-between">
                <h2 className="flex items-center gap-2">
                  <Activity size={15} className="text-primary" />
                  Actividad semanal del vecindario
                </h2>
                <span className="text-[9px] text-muted-foreground">DATOS DE DEMOSTRACIÓN</span>
              </div>
              <div className="mini-bars">
                {["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"].map((day, i) => (
                  <div key={day}>
                    <i
                      style={
                        {
                          "--bar-height": `${[45, 70, 55, 90, 65, 30, 40][i]}%`,
                        } as import("react").CSSProperties
                      }
                    />
                    <span>{day}</span>
                  </div>
                ))}
              </div>
            </section>
            <section className="analytics-band">
              <h2>Distribución por estado</h2>
              <div className="space-y-4 mt-7">
                {stats.slice(1, 4).map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between mb-2 text-[11px]">
                      <span className="text-muted-foreground">{s.label}</span>
                      <span className={`tone-${s.color}`}>{s.value}</span>
                    </div>
                    <progress
                      className={`w-full h-1 tone-${s.color}`}
                      value={s.value}
                      max={data.incidents.length}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
        {form !== undefined && (
          <IncidentForm
            incident={form}
            {...(coordinates ? { coordinates } : {})}
            onClose={() => setForm(undefined)}
          />
        )}{" "}
        {selected && (
          <IncidentDrawer
            key={selected.id}
            incident={data.incidents.find((i) => i.id === selected.id) ?? selected}
            onClose={() => setSelected(null)}
            onEdit={() => edit(selected)}
            onDelete={() => setDeleting(selected)}
            onLocate={() => {
              setFocused(selected);
              setSelected(null);
              if (view === "incidents")
                void navigate({ to: "/mapa", search: { q: selected.name } });
            }}
          />
        )}
        <ConfirmDialog
          open={Boolean(deleting)}
          onClose={() => setDeleting(null)}
          onConfirm={() => void remove()}
          busy={busy}
          title="¿Eliminar alerta?"
          description={`Se eliminará «${deleting?.name ?? ""}» del mapa y la tabla. Esta acción no se puede deshacer.`}
        />
      </motion.div>
    </AppShell>
  );
}
