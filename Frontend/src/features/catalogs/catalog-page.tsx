import { useState } from "react";
import { useSearch, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Plus, Search, Pencil, Trash2, Layers, Flag, Save, Skull } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AppShell } from "@/components/geotracker/app-shell";
import { PageHeading, ConfirmDialog } from "@/components/geotracker/shared";
import { useData } from "@/context/data-context";
import { categoryService } from "@/services/categoryService";
import { priorityService } from "@/services/priorityService";
import { villainService } from "@/services/villainService";
import { errorMessage } from "@/services/api";
import type { Category } from "@/types";
import { toast } from "sonner";
type Kind = "categories" | "priorities" | "villains";
const services = {
  categories: categoryService,
  priorities: priorityService,
  villains: villainService,
};
const labels: Record<
  Kind,
  { plural: string; one: string; newLabel: string; description: string; usage: string }
> = {
  categories: {
    plural: "Tipos de amenaza",
    one: "tipo de amenaza",
    newLabel: "Nuevo tipo de amenaza",
    description: "Organiza las alertas arácnidas por tipo de amenaza.",
    usage: "ALERTAS",
  },
  priorities: {
    plural: "Sentido arácnido",
    one: "nivel de sentido arácnido",
    newLabel: "Nuevo nivel",
    description: "Define qué tan fuerte hormiguea tu sentido arácnido.",
    usage: "ALERTAS",
  },
  villains: {
    plural: "Villanos",
    one: "villano",
    newLabel: "Nuevo villano",
    description: "Galería de villanos. Cada alerta puede referenciar al villano responsable.",
    usage: "ALERTAS",
  },
};
const usesOf = (
  kind: Kind,
  id: string,
  incidents: { category: string; priority: string; villain: string }[],
) =>
  incidents.filter((i) =>
    kind === "categories"
      ? i.category === id
      : kind === "priorities"
        ? i.priority === id
        : i.villain === id,
  ).length;
const schema = z.object({
  name: z.string().trim().min(2, "Escribe al menos 2 caracteres").max(60),
  description: z.string().trim().min(3, "Agrega una descripción").max(250),
  color: z.enum(["cyan", "blue", "green", "amber", "red"]),
});
type Values = z.infer<typeof schema>;
function CatalogForm({
  item,
  kind,
  onClose,
}: {
  item: Category | null;
  kind: Kind;
  onClose: () => void;
}) {
  const { data, update } = useData();
  const [busy, setBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? "",
      description: item?.description ?? "",
      color: (["cyan", "blue", "green", "amber", "red"].includes(item?.color ?? "")
        ? item?.color
        : "cyan") as Values["color"],
    },
  });
  const submit = async (values: Values) => {
    if (
      data[kind].some(
        (row) =>
          row.id !== item?.id && row.name.toLocaleLowerCase() === values.name.toLocaleLowerCase(),
      )
    ) {
      toast.error("Ya existe un registro con ese nombre");
      return;
    }
    setBusy(true);
    try {
      // Sin id crea (POST) y con id edita (PUT); el id nuevo lo genera MongoDB
      const row = await services[kind].save(item ? { ...values, id: item.id } : values);
      update((s) => ({
        ...s,
        [kind]: item ? s[kind].map((i) => (i.id === row.id ? row : i)) : [...s[kind], row],
      }));
      toast.success(item ? "Registro actualizado" : "Registro creado");
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo guardar el registro"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogTitle>
          {item ? "Editar" : "Nuevo"} {labels[kind].one}
        </DialogTitle>
        <DialogDescription>{labels[kind].description}</DialogDescription>
        <form className="space-y-4" onSubmit={handleSubmit(submit)}>
          <div className="form-field">
            <label htmlFor="catalog-name">Nombre</label>
            <Input id="catalog-name" {...register("name")} maxLength={60} />
            {errors.name && <span className="form-error">{errors.name.message}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="catalog-description">Descripción</label>
            <textarea
              id="catalog-description"
              {...register("description")}
              rows={3}
              maxLength={250}
            />
            {errors.description && <span className="form-error">{errors.description.message}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="catalog-color">Color</label>
            <select id="catalog-color" {...register("color")}>
              <option value="cyan">Cian</option>
              <option value="blue">Azul</option>
              <option value="green">Verde</option>
              <option value="amber">Ámbar</option>
              <option value="red">Rojo</option>
            </select>
          </div>
          <div className="modal-actions">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy}>
              <Save />
              {busy ? "Guardando…" : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function CatalogPage({ kind }: { kind: Kind }) {
  const { data, update } = useData();
  const search = useSearch({ strict: false });
  const navigate = useNavigate();
  const [form, setForm] = useState<Category | null | undefined>();
  const [deleting, setDeleting] = useState<Category | null>(null);
  const name = labels[kind].plural;
  const rows = data[kind].filter(
    (i) => !search.q || i.name.toLocaleLowerCase().includes(search.q.toLocaleLowerCase()),
  );
  const remove = async () => {
    if (!deleting) return;
    if (usesOf(kind, deleting.id, data.incidents) > 0) {
      toast.error("Este registro tiene alertas asociadas. Reasígnalas antes de eliminarlo.");
      setDeleting(null);
      return;
    }
    try {
      await services[kind].remove(deleting.id);
      update((s) => ({ ...s, [kind]: s[kind].filter((i) => i.id !== deleting.id) }));
      toast.success("Registro eliminado");
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo eliminar el registro"));
    } finally {
      setDeleting(null);
    }
  };
  return (
    <AppShell>
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
        <PageHeading
          eyebrow="ARCHIVO ARÁCNIDO"
          title={name}
          description={labels[kind].description}
          actions={
            <Button onClick={() => setForm(null)}>
              <Plus />
              {labels[kind].newLabel}
            </Button>
          }
        />
        <div className="catalog-toolbar">
          <div className="search-input w-full max-w-sm">
            <Search />
            <Input
              placeholder={`Buscar ${name.toLocaleLowerCase()}…`}
              aria-label={`Buscar ${name.toLocaleLowerCase()}`}
              value={search.q ?? ""}
              onChange={(e) =>
                void navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, q: e.target.value }),
                  resetScroll: false,
                })
              }
            />
          </div>
          <span className="text-xs text-muted-foreground">{rows.length} registros</span>
        </div>
        <section className="table-section">
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>NOMBRE</th>
                  <th>DESCRIPCIÓN</th>
                  <th>ALERTAS</th>
                  <th>COLOR</th>
                  <th>ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <span className={`flex items-center gap-3 tone-${row.color}`}>
                        {kind === "categories" ? (
                          <Layers size={16} />
                        ) : kind === "priorities" ? (
                          <Flag size={16} />
                        ) : (
                          <Skull size={16} />
                        )}
                        <span className="text-foreground">{row.name}</span>
                      </span>
                    </td>
                    <td className="text-muted-foreground">{row.description}</td>
                    <td>{usesOf(kind, row.id, data.incidents)}</td>
                    <td>
                      <span className={`badge tone-${row.color}`}>
                        <i />
                        {
                          (
                            {
                              cyan: "Cian",
                              blue: "Azul",
                              green: "Verde",
                              amber: "Ámbar",
                              red: "Rojo",
                            } as Record<string, string>
                          )[row.color]
                        }
                      </span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Editar"
                          aria-label={`Editar ${row.name}`}
                          onClick={() => setForm(row)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Eliminar"
                          aria-label={`Eliminar ${row.name}`}
                          onClick={() => setDeleting(row)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <div className="empty-state">No se encontraron registros.</div>}
          </div>
        </section>
        {form !== undefined && (
          <CatalogForm item={form} kind={kind} onClose={() => setForm(undefined)} />
        )}
        <ConfirmDialog
          open={Boolean(deleting)}
          onClose={() => setDeleting(null)}
          onConfirm={() => void remove()}
          title="¿Eliminar registro?"
          description={`Se eliminará «${deleting?.name ?? ""}». Los registros con alertas asociadas no se pueden eliminar.`}
        />
      </motion.div>
    </AppShell>
  );
}
