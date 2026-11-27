import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Save, ShieldCheck, Bell, Palette, Upload } from "lucide-react";
import { AppShell } from "@/components/geotracker/app-shell";
import { PageHeading } from "@/components/geotracker/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useData } from "@/context/data-context";
import { getSession, setSession } from "@/context/session";
import { errorMessage } from "@/services/api";
import { userService } from "@/services/userService";
import { toast } from "sonner";
const schema = z.object({
  name: z.string().trim().min(3, "Ingresa al menos 3 caracteres").max(100),
  email: z.string().email("Correo inválido").max(255),
});
export function ProfilePage() {
  const { data, update } = useData();
  const sessionUser = getSession();
  const user = data.users.find((u) => u.id === sessionUser?.id) ?? sessionUser ?? data.users[0];
  const [alerts, setAlerts] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "" },
  });
  const submit = async (values: z.infer<typeof schema>) => {
    if (!user) return;
    setBusy(true);
    try {
      const saved = await userService.update(user.id, values);
      update((s) => ({ ...s, users: s.users.map((u) => (u.id === user.id ? saved : u)) }));
      setSession(saved); // actualiza el nombre que se ve en la cabecera
      toast.success("Perfil actualizado");
    } catch (error) {
      toast.error(errorMessage(error, "No se pudo actualizar el perfil"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <AppShell>
      <PageHeading
        eyebrow="MI WORKSPACE"
        title="Mi perfil"
        description="Información personal y preferencias de tu cuenta."
      />
      <div className="profile-grid">
        <section className="profile-summary">
          <div className="avatar large overflow-hidden">
            {avatar ? (
              <img src={avatar} alt="Avatar de perfil" className="h-full w-full object-cover" />
            ) : (
              user?.initials
            )}
          </div>
          <h2 className="text-xl mt-5 mb-1">{user?.name}</h2>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
          <span className="badge tone-cyan">
            <ShieldCheck size={12} />
            {user?.role}
          </span>
          <label className="flex items-center gap-2 mt-6 cursor-pointer text-primary">
            <Upload size={14} />
            Cambiar avatar
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              aria-label="Cambiar avatar"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (
                  !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
                  file.size > 2 * 1024 * 1024
                ) {
                  toast.error("Selecciona una imagen PNG, JPG o WebP de hasta 2 MB");
                  return;
                }
                if (avatar) URL.revokeObjectURL(avatar);
                setAvatar(URL.createObjectURL(file));
                toast.success("Avatar actualizado en la sesión");
              }}
            />
          </label>
        </section>
        <div className="profile-settings">
          <h2>Información personal</h2>
          <form className="form-grid mt-6" onSubmit={handleSubmit(submit)}>
            <div className="form-field">
              <label htmlFor="profile-name">Nombre completo</label>
              <Input id="profile-name" {...register("name")} />
              {errors.name && <span className="form-error">{errors.name.message}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="profile-email">Correo electrónico</label>
              <Input id="profile-email" type="email" {...register("email")} />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>
            <div className="form-field full">
              <Button type="submit" disabled={busy} className="w-fit">
                <Save />
                {busy ? "Guardando…" : "Guardar cambios"}
              </Button>
            </div>
          </form>
          <h2 className="mt-10" id="settings">
            Settings / Preferencias
          </h2>
          <div className="setting-row">
            <div>
              <p className="flex items-center gap-2">
                <Bell size={14} className="text-primary" />
                Alertas arácnidas
              </p>
              <small>Notificaciones dentro del workspace</small>
            </div>
            <Switch aria-label="Alertas arácnidas" checked={alerts} onCheckedChange={setAlerts} />
          </div>
          <div className="setting-row">
            <div>
              <p>Resumen por correo</p>
              <small>Preferencia simulada, no se enviarán correos</small>
            </div>
            <Switch
              aria-label="Resumen por correo"
              checked={emailAlerts}
              onCheckedChange={setEmailAlerts}
            />
          </div>
          <div className="setting-row">
            <div>
              <p className="flex items-center gap-2">
                <Palette size={14} className="text-primary" />
                Apariencia
              </p>
              <small>Tema del centro de operaciones</small>
            </div>
            <span className="badge tone-cyan">Oscuro · HUD</span>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
