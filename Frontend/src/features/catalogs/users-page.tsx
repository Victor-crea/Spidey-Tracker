import { useSearch, useNavigate } from "@tanstack/react-router";
import { Users, Search } from "lucide-react";
import { AppShell } from "@/components/geotracker/app-shell";
import { PageHeading } from "@/components/geotracker/shared";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useData } from "@/context/data-context";
import { toast } from "sonner";
export function UsersPage() {
  const { data, update } = useData();
  const search = useSearch({ strict: false });
  const navigate = useNavigate();
  const rows = data.users.filter(
    (u) => !search.q || `${u.name} ${u.email}`.toLowerCase().includes(search.q.toLowerCase()),
  );
  return (
    <AppShell>
      <PageHeading
        eyebrow="ARCHIVO ARÁCNIDO"
        title="Aliados"
        description="El equipo arácnido y sus permisos de acceso."
      />
      <div className="catalog-toolbar">
        <div className="search-input w-full max-w-sm">
          <Search />
          <Input
            placeholder="Buscar aliado…"
            aria-label="Buscar aliado"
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
        <span className="badge tone-cyan">
          <Users size={12} />
          {data.users.length} miembros
        </span>
      </div>
      <section className="table-section">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>ALIADO</th>
                <th>CORREO</th>
                <th>ROL</th>
                <th>ALERTAS</th>
                <th>ESTADO</th>
                <th>ACCESO</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td>
                    <span className="flex items-center gap-3">
                      <span className="avatar">{u.initials}</span>
                      {u.name}
                    </span>
                  </td>
                  <td className="text-muted-foreground">{u.email}</td>
                  <td>
                    <select
                      aria-label={`Rol de ${u.name}`}
                      value={u.role}
                      onChange={(e) => {
                        update((s) => ({
                          ...s,
                          users: s.users.map((row) =>
                            row.id === u.id ? { ...row, role: e.target.value } : row,
                          ),
                        }));
                        toast.success("Rol actualizado en la demostración");
                      }}
                    >
                      <option>Spider-Man</option>
                      <option>Aliado</option>
                      <option>Analista</option>
                    </select>
                  </td>
                  <td>{data.incidents.filter((i) => i.user === u.id).length}</td>
                  <td>
                    <span className={`badge tone-${u.active ? "green" : "red"}`}>
                      <i />
                      {u.active ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td>
                    <Switch
                      aria-label={`Acceso de ${u.name}`}
                      checked={u.active}
                      onCheckedChange={(active) => {
                        update((s) => ({
                          ...s,
                          users: s.users.map((row) => (row.id === u.id ? { ...row, active } : row)),
                        }));
                        toast.success("Acceso actualizado en la demostración");
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <div className="empty-state">No se encontraron aliados.</div>}
        </div>
      </section>
    </AppShell>
  );
}
