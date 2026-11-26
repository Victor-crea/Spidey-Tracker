import { useEffect, useState, type ReactNode } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  Clock,
  CheckCheck,
  Flag,
  Radio,
  Building2,
  ShieldAlert,
  Swords,
  LifeBuoy,
  Cpu,
  Orbit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Category, Status } from "@/types";
export function SpiderIcon({ size = 24, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="12" cy="14" rx="3" ry="3.6" stroke="none" />
      <circle cx="12" cy="8.6" r="1.9" stroke="none" />
      <path
        fill="none"
        d="M9.4 12.4 4.5 8.5 2.5 9.5M9.1 14 3 14.2 2 16.5M9.5 15.8 5.5 19.6 5 21.5M14.6 12.4l4.9-3.9 2 1M14.9 14l6.1.2 1 2.3M14.5 15.8l4 3.8.5 1.9"
      />
    </svg>
  );
}
export function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <SpiderIcon size={22} />
      </div>
      <span className="brand-text">
        <small>FRIENDLY NEIGHBORHOOD</small>SPIDEY<span>TRACKER</span>
      </span>
    </div>
  );
}
export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`badge tone-${status === "Neutralizada" ? "green" : status === "En persecución" ? "blue" : "red"}`}
    >
      <i />
      {status}
    </span>
  );
}
export function PriorityLabel({ name, color }: { name: string; color: string }) {
  return (
    <span className={`priority-label tone-${color}`}>
      <Flag />
      {name}
    </span>
  );
}
export function CategoryIcon({ category }: { category: Category | undefined }) {
  const Icon =
    category?.id === "cat-1"
      ? Swords
      : category?.id === "cat-2"
        ? LifeBuoy
        : category?.id === "cat-3"
          ? ShieldAlert
          : category?.id === "cat-4"
            ? Cpu
            : Orbit;
  return (
    <span className={`category-icon tone-${category?.color ?? "cyan"}`}>
      <Icon />
    </span>
  );
}
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  busy = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  busy?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <div className="stat-icon tone-red">
          <AlertTriangle />
        </div>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <div className="modal-actions">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="destructive" disabled={busy} onClick={onConfirm}>
            {busy ? "Eliminando…" : "Eliminar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div className="min-w-0">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="heading-actions shrink-0">{actions}</div>
    </div>
  );
}
export const statIcons = [Radio, Clock, AlertTriangle, CheckCheck, Building2, ShieldAlert];
export function StatsCard({
  label,
  value,
  index,
  color,
}: {
  label: string;
  value: number;
  index: number;
  color: string;
}) {
  const Icon = statIcons[index] ?? Radio;
  const [display, setDisplay] = useState(value);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.7,
      onUpdate: (n) => setDisplay(Math.round(n)),
    });
    return () => controls.stop();
  }, [value, reduced]);
  return (
    <motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      whileHover={reduced ? {} : { y: -3 }}
      className={`stat-card tone-${color}`}
    >
      <div className="stat-top">
        <div className="stat-icon">
          <Icon />
        </div>
        <span>↗ {index === 0 ? "12.5" : index === 1 ? "4.2" : "8.3"}%</span>
      </div>
      <div className="stat-value text-foreground">{display.toString().padStart(3, "0")}</div>
      <div className="stat-label">{label}</div>
      <svg className="sparkline" viewBox="0 0 70 25" aria-hidden="true">
        <path
          d={
            index % 2
              ? "M0 20L10 14L18 17L29 7L40 11L50 5L60 8L70 1"
              : "M0 22L10 17L20 20L30 9L40 14L50 6L60 10L70 2"
          }
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      <div className="stat-bottom">
        <span>{index === 1 ? "Requieren atención" : index === 3 ? "Completadas" : "Este mes"}</span>
        <span className="text-muted-foreground">vs. mes anterior</span>
      </div>
    </motion.div>
  );
}
