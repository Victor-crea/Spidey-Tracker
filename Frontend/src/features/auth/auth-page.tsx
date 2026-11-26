import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Brand, SpiderIcon } from "@/components/geotracker/shared";
import {
  loginSchema,
  registerSchema,
  authService,
  AuthError,
  DEMO_PASSWORD,
} from "@/services/authService";
import { useData } from "@/context/data-context";
import { toast } from "sonner";
const formSchema = z.object({
  email: z.string().trim().email("Ingresa un correo válido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  name: z.string().max(100).optional(),
  confirm: z.string().optional(),
});
type Values = z.infer<typeof formSchema>;
export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const { update } = useData();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(formSchema) });
  const submit = async (values: Values) => {
    setFormError("");
    const result = isRegister
      ? registerSchema.safeParse({
          ...values,
          name: values.name ?? "",
          confirm: values.confirm ?? "",
        })
      : loginSchema.safeParse(values);
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (key === "name" || key === "confirm" || key === "email" || key === "password")
          setError(key, { message: issue.message });
      });
      return;
    }
    setBusy(true);
    try {
      if (isRegister) {
        const user = await authService.signUp(registerSchema.parse(values));
        update((s) => ({ ...s, users: [user, ...s.users] }));
        toast.success("¡Bienvenido al equipo! Cuenta creada");
      } else {
        await authService.signIn(loginSchema.parse(values));
        toast.success("Sesión iniciada. ¡Buen patrullaje!");
      }
      await navigate({ to: "/", search: {} });
    } catch (error) {
      const message =
        error instanceof AuthError ? error.message : "No se pudo completar la operación";
      setFormError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-layout">
      <div className="auth-visual">
        <div className="auth-grid" />
        <div className="digital-particles" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <Brand />
        <div className="auth-radar">
          <SpiderIcon size={150} />
        </div>
        <div>
          <div className="eyebrow">TU VECINDARIO AMISTOSO</div>
          <h1>
            Un gran poder
            <br />
            <span className="text-primary">exige una gran ubicación.</span>
          </h1>
          <p>Rastrea villanos, rescates y anomalías por toda Nueva York.</p>
          <small className="font-mono text-[9px] text-muted-foreground">
            SPIDEY TRACKER / CENTRO DE GEORREFERENCIACIÓN
          </small>
        </div>
      </div>
      <div className="auth-form-side">
        <div className="auth-form">
          <div className="mb-10 md:hidden">
            <Brand />
          </div>
          <div className="eyebrow">ACCESO A LA BASE</div>
          <h2>{isRegister ? "ÚNETE A LA RED" : "INICIA SESIÓN"}</h2>
          <p>{isRegister ? "Crea tu cuenta de aliado arácnido." : "Ingresa a tu base de mando."}</p>
          <span className="badge tone-cyan mb-6">
            <ShieldCheck size={12} />
            Entorno de demostración
          </span>
          <form onSubmit={handleSubmit(submit)} noValidate>
            {isRegister && (
              <div className="form-field">
                <label htmlFor="auth-name">Nombre completo</label>
                <Input
                  id="auth-name"
                  placeholder="Tu nombre"
                  maxLength={100}
                  autoComplete="name"
                  {...register("name")}
                />
                {errors.name && <span className="form-error">{errors.name.message}</span>}
              </div>
            )}
            <div className="form-field">
              <label htmlFor="auth-email">Correo</label>
              <Input
                id="auth-email"
                type="email"
                placeholder="nombre@ejemplo.com"
                autoComplete="email"
                maxLength={255}
                {...register("email")}
              />
              {errors.email && <span className="form-error">{errors.email.message}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="auth-password">Contraseña</label>
              <div className="relative">
                <Input
                  id="auth-password"
                  type={show ? "text" : "password"}
                  placeholder="Mínimo 8 caracteres"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  maxLength={128}
                  {...register("password")}
                  className="pr-10"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0"
                  type="button"
                  title={show ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              {errors.password && <span className="form-error">{errors.password.message}</span>}
            </div>
            {isRegister && (
              <div className="form-field">
                <label htmlFor="auth-confirm">Confirmar contraseña</label>
                <Input
                  id="auth-confirm"
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  {...register("confirm")}
                />
                {errors.confirm && <span className="form-error">{errors.confirm.message}</span>}
              </div>
            )}
            {!isRegister && (
              <label className="mb-6 flex items-center gap-2">
                <Checkbox checked={remember} onCheckedChange={(v) => setRemember(Boolean(v))} />
                Recordarme durante esta sesión
              </label>
            )}
            {formError && (
              <div className="form-error mb-4" role="alert">
                {formError}
              </div>
            )}
            <Button variant="tracker" type="submit" className="w-full h-10" disabled={busy}>
              {busy ? "Ingresando…" : isRegister ? "CREAR CUENTA" : "ENTRAR"}
              <ArrowRight />
            </Button>
          </form>
          <div className="mt-5 text-center text-xs text-muted-foreground">
            {isRegister ? "¿Ya tienes una cuenta?" : "¿No tienes una cuenta?"}{" "}
            <Link to={isRegister ? "/login" : "/registro"} className="text-primary">
              {isRegister ? "Inicia sesión" : "Regístrate"}
            </Link>
          </div>
          <div className="demo-credentials">
            <strong>Usuario de prueba</strong>
            <span>peter@dailybugle.demo</span>
            <span>{DEMO_PASSWORD}</span>
          </div>
          <small className="mt-7 block text-center">© 2026 Spidey Tracker</small>
        </div>
      </div>
    </div>
  );
}
