import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { incidentSchema, type IncidentInput } from "@/utils/incidents";
import { useData } from "@/context/data-context";
import { incidentService } from "@/services/incidentService";
import { errorMessage } from "@/services/api";
import { getSession } from "@/context/session";
import type { Incident } from "@/types";
import { toast } from "sonner";
export function IncidentForm({
  incident,
  coordinates,
  onClose,
}: {
  incident: Incident | null;
  coordinates?: [number, number];
  onClose: () => void;
}) {
  const { data, update } = useData();
  const [busy, setBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IncidentInput>({
    resolver: zodResolver(incidentSchema),
    defaultValues: incident ?? {
      name: "",
      description: "",
      category: data.categories[0]?.id ?? "",
      priority: data.priorities[2]?.id ?? "",
      villain: "",
      status: "Detectada",
      user: getSession()?.id ?? data.users[0]?.id ?? "",
      date: "2026-11-25",
      lat: coordinates?.[0] ?? 40.7484,
      lng: coordinates?.[1] ?? -73.9857,
    },
  });
  const submit = async (v: IncidentInput) => {
    setBusy(true);
    try {
      const saved = incident
        ? await incidentService.update({ ...v, id: incident.id })
        : await incidentService.create(v);
      update((s) => ({
        ...s,
        incidents: incident
          ? s.incidents.map((i) => (i.id === saved.id ? saved : i))
          : [saved, ...s.incidents],
      }));
      toast.success(incident ? "Alerta actualizada" : "Alerta registrada");
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo guardar la alerta"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto max-w-xl">
        <div className="eyebrow">ALERTA GEORREFERENCIADA</div>
        <DialogTitle>{incident ? "Editar alerta" : "Nueva alerta"}</DialogTitle>
        <DialogDescription>
          {incident
            ? "Edita los datos de la alerta."
            : "Registra la alerta arácnida y su ubicación exacta."}
        </DialogDescription>
        <form onSubmit={handleSubmit(submit)} className="form-grid">
          <div className="form-field full">
            <label htmlFor="incident-name">Nombre de la alerta</label>
            <Input
              id="incident-name"
              placeholder="Ej. Duende Verde en Queensboro Bridge"
              maxLength={120}
              {...register("name")}
            />
            {errors.name && <span className="form-error">{errors.name.message}</span>}
          </div>
          <div className="form-field full">
            <label htmlFor="incident-description">Descripción</label>
            <textarea
              id="incident-description"
              rows={3}
              maxLength={1000}
              placeholder="Describe lo que detectó tu sentido arácnido…"
              {...register("description")}
            />
            {errors.description && <span className="form-error">{errors.description.message}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="incident-category">Categoría</label>
            <select id="incident-category" {...register("category")}>
              {data.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="incident-priority">Prioridad</label>
            <select id="incident-priority" {...register("priority")}>
              {data.priorities.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="incident-villain">Villano</label>
            <select id="incident-villain" {...register("villain")}>
              <option value="">Ninguno (rescate / civil)</option>
              {data.villains.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="incident-status">Estado</label>
            <select id="incident-status" {...register("status")}>
              <option>Detectada</option>
              <option>En persecución</option>
              <option>Neutralizada</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="incident-user">Héroe a cargo</label>
            <select id="incident-user" {...register("user")}>
              {data.users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field full">
            <label htmlFor="incident-date">Fecha</label>
            <Input id="incident-date" type="date" {...register("date")} />
          </div>
          <div className="form-field">
            <label htmlFor="incident-lat" className="flex gap-1">
              <MapPin size={12} />
              Latitud
            </label>
            <Input id="incident-lat" type="number" step="any" {...register("lat")} />
            {errors.lat && <span className="form-error">Latitud entre -90 y 90</span>}
          </div>
          <div className="form-field">
            <label htmlFor="incident-lng">Longitud</label>
            <Input id="incident-lng" type="number" step="any" {...register("lng")} />
            {errors.lng && <span className="form-error">Longitud entre -180 y 180</span>}
          </div>
          <div className="modal-actions form-field full flex-row">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button disabled={busy} type="submit">
              <Save />
              {busy ? "Guardando…" : incident ? "GUARDAR CAMBIOS" : "CREAR ALERTA"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
