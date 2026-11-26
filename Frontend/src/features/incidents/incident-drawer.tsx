import { useState } from "react";
import { motion } from "framer-motion";
import { X, Pencil, Trash2, MapPin, Send, History, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge, PriorityLabel } from "@/components/geotracker/shared";
import { useData } from "@/context/data-context";
import { formatDate } from "@/utils/incidents";
import type { Incident } from "@/types";
export function IncidentDrawer({
  incident,
  onClose,
  onEdit,
  onDelete,
  onLocate,
}: {
  incident: Incident;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onLocate: () => void;
}) {
  const { data } = useData();
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<string[]>([]);
  const cat = data.categories.find((c) => c.id === incident.category);
  const pri = data.priorities.find((p) => p.id === incident.priority);
  const user = data.users.find((u) => u.id === incident.user);
  const villain = data.villains.find((v) => v.id === incident.villain);
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="drawer-overlay"
        onClick={onClose}
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label="Detalles de alerta"
        initial={{ x: 410 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.25 }}
        className="incident-drawer"
      >
        <div className="flex items-center justify-between">
          <span className="eyebrow">ALERTA ARÁCNIDA</span>
          <Button size="icon" variant="ghost" aria-label="Cerrar detalles" onClick={onClose}>
            <X />
          </Button>
        </div>
        <h2 className="mt-3 mb-4 text-2xl">{incident.name}</h2>
        <div className="flex items-center gap-3">
          <StatusBadge status={incident.status} />
          <PriorityLabel name={pri?.name ?? "Sin prioridad"} color={pri?.color ?? "cyan"} />
        </div>
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{incident.description}</p>
        <dl className="detail-grid">
          <div>
            <dt>Categoría</dt>
            <dd>{cat?.name}</dd>
          </div>
          <div>
            <dt>Villano</dt>
            <dd>{villain?.name ?? "Ninguno"}</dd>
          </div>
          <div>
            <dt>Fecha de registro</dt>
            <dd>{formatDate(incident.date)}</dd>
          </div>
          <div>
            <dt>Héroe a cargo</dt>
            <dd>{user?.name}</dd>
          </div>
          <div>
            <dt>Coordenadas</dt>
            <dd className="font-mono text-[10px]">
              {incident.lat.toFixed(5)}, {incident.lng.toFixed(5)}
            </dd>
          </div>
        </dl>
        <Button variant="outline" className="w-full" onClick={onLocate}>
          <MapPin />
          RASTREAR
        </Button>
        <div className="sidebar-divider mx-0" />
        <h3 className="flex items-center gap-2 text-sm">
          <History size={15} className="text-primary" />
          Historial de actividad
        </h3>
        <div className="timeline">
          <div className="timeline-item">
            <p>Alerta registrada</p>
            <small>
              {formatDate(incident.date)} · {user?.name}
            </small>
          </div>
          <div className="timeline-item">
            <p>Asignada al equipo arácnido</p>
            <small>09:35 · Peter Parker</small>
          </div>
          <div className="timeline-item">
            <p>Estado actual: {incident.status}</p>
            <small>Última actualización · Hoy</small>
          </div>
        </div>
        <h3 className="mt-7 flex items-center gap-2 text-sm">
          <MessageSquare size={15} className="text-primary" />
          Comentarios
        </h3>
        <div className="comment">
          <span className="text-xs text-primary">
            Gwen Stacy <small className="text-muted-foreground"> · 10:12</small>
          </span>
          <p>Mi sentido arácnido ya lo detectó. Voy en camino con telarañas de sobra.</p>
        </div>
        {comments.map((c, i) => (
          <div key={i} className="comment">
            <span className="text-xs text-primary">Peter Parker · Ahora</span>
            <p>{c}</p>
          </div>
        ))}
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (comment.trim()) {
              setComments([...comments, comment.trim()]);
              setComment("");
            }
          }}
        >
          <Input
            placeholder="Agregar comentario…"
            aria-label="Comentario"
            value={comment}
            maxLength={1000}
            onChange={(e) => setComment(e.target.value)}
          />
          <Button
            size="icon"
            type="submit"
            aria-label="Enviar comentario"
            disabled={!comment.trim()}
          >
            <Send />
          </Button>
        </form>
        <div className="mt-8 flex gap-2">
          <Button className="flex-1" onClick={onEdit}>
            <Pencil />
            EDITAR
          </Button>
          <Button variant="tracker" aria-label="Eliminar alerta" onClick={onDelete}>
            <Trash2 /> ELIMINAR
          </Button>
        </div>
      </motion.aside>
    </>
  );
}
