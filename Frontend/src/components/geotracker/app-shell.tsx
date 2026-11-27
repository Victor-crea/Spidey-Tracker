import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  CircleHelp,
  X,
  Radio,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { navigation } from "@/constants/navigation";
import { useData } from "@/context/data-context";
import { notifications } from "@/mock/notifications";
import { getSession } from "@/context/session";
import { authService } from "@/services/authService";
import type { User } from "@/types";
import { Brand, SpiderIcon } from "./shared";
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [notices, setNotices] = useState(false);
  const [seen, setSeen] = useState(false);
  const [clock, setClock] = useState("--:--:--");
  useEffect(() => {
    const tick = () =>
      setClock(
        new Intl.DateTimeFormat("es-MX", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: "America/New_York",
        }).format(new Date()),
      );
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);
  const { data, loading, error, reload } = useData();
  const path = useLocation({ select: (l) => l.pathname });
  const navigate = useNavigate();
  const current = navigation.find((n) => n.to === path);
  // Sesión: sin iniciar sesión no se puede entrar a las vistas internas.
  const [user, setUser] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    const session = getSession();
    if (!session) {
      void navigate({ to: "/login", search: {}, replace: true });
      return;
    }
    setUser(session);
    setChecked(true);
  }, [navigate]);
  const logout = async () => {
    await authService.signOut();
    void navigate({ to: "/login", search: {}, replace: true });
  };
  if (checked && error)
    return (
      <div className="load-map" role="alert">
        <SpiderIcon size={42} />
        <p className="mt-4 text-sm">No se pudieron cargar los datos. ¿Está encendido el backend?</p>
        <div className="mt-4 flex gap-2">
          <button type="button" className="hud-button" onClick={reload}>
            Reintentar
          </button>
          <button type="button" className="hud-button" onClick={() => void logout()}>
            Cerrar sesión
          </button>
        </div>
      </div>
    );
  if (!checked || loading)
    return (
      <div className="load-map" role="status" aria-live="polite">
        <SpiderIcon size={42} className="loader-cross" />
      </div>
    );
  return (
    <div className={`app-layout ${collapsed ? "collapsed" : ""} ${mobile ? "mobile-open" : ""}`}>
      {mobile && <div className="mobile-backdrop" onClick={() => setMobile(false)} />}
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-subtitle">SPIDEY CONSOLE / NYC</div>
        <div className="nav-label">01 / PATRULLA</div>
        <nav>
          {navigation.slice(0, 3).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: true }}
              className="nav-link"
              onClick={() => setMobile(false)}
              title={item.label}
            >
              <item.icon />
              <span className="nav-text">{item.label}</span>
              {item.to === "/incidencias" && (
                <span className="nav-count">{data.incidents.length}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-divider" />
        <div className="nav-label">02 / ARCHIVO</div>
        <nav>
          {navigation.slice(3, 7).map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="nav-link"
              title={item.label}
              onClick={() => setMobile(false)}
            >
              <item.icon />
              <span className="nav-text">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="system-panel">
            <small>SENTIDO ARÁCNIDO</small>
            <p>
              <i className="status-dot" /> SPIDEY ONLINE
            </p>
            <div className="mt-3 flex justify-between text-[9px] text-muted-foreground">
              <span>Entorno de demostración</span>
              <span className="tone-cyan">DEMO</span>
            </div>
          </div>
          <nav>
            <Link to="/perfil" className="nav-link" title="Mi perfil">
              <span className="shrink-0">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21v-3a8 8 0 0116 0v3" />
                </svg>
              </span>
              <span className="nav-text">Perfil</span>
            </Link>
            <Link
              to="/login"
              className="nav-link"
              title="Cerrar sesión"
              onClick={() => void authService.signOut()}
            >
              <LogOut />
              <span className="nav-text">Cerrar sesión</span>
            </Link>
          </nav>
          <div className="sidebar-divider" />
          <div className="sidebar-footer">SPIDEY TRACKER / NYC</div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Alternar menú"
              title="Alternar menú"
              onClick={() => {
                setCollapsed(!collapsed);
                setMobile(!mobile);
              }}
            >
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            </Button>
            <div className="tracker-wordmark">
              <SpiderIcon size={26} />
              <div>
                <strong>
                  SPIDEY <span>TRACKER</span>
                </strong>
                <small>
                  VECINDARIO AMISTOSO / {current?.label.toUpperCase() ?? "BASE DE MANDO"}
                </small>
              </div>
            </div>
          </div>
          <div className="topbar-actions">
            <span className="live-label">
              <i className="status-dot" />
              ONLINE
            </span>
            <div className="header-events">
              <Radio />
              <strong>{data.incidents.length.toString().padStart(3, "0")}</strong>
              <span>ALERTAS</span>
            </div>
            <time className="header-clock">
              {clock}
              <small>HORA NYC</small>
            </time>
            <Button
              variant="ghost"
              size="icon"
              title="Ayuda"
              aria-label="Ayuda"
              onClick={() => setNotices(!notices)}
            >
              <CircleHelp />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label="Notificaciones"
              title="Notificaciones"
              onClick={() => {
                setNotices(!notices);
                setSeen(true);
              }}
            >
              <Bell />
              {!seen && (
                <i className="absolute right-2 top-1.5 h-1.5 w-1.5 rounded-full bg-destructive" />
              )}
            </Button>
            <Link to="/perfil" className="flex items-center gap-10">
              <div className="flex items-center gap-2.5">
                <div className="avatar">{user?.initials ?? "PP"}</div>
                <div className="user-meta">
                  <strong>{user?.name ?? "Peter Parker"}</strong>
                  <small>{user?.role ?? "Spider-Man"}</small>
                </div>
                <ChevronDown size={12} className="text-muted-foreground" />
              </div>
            </Link>
          </div>
        </header>
        {notices && (
          <div className="notification-panel">
            <div className="flex items-center justify-between">
              <h2 className="m-0 text-sm">Notificaciones</h2>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Cerrar notificaciones"
                onClick={() => setNotices(false)}
              >
                <X />
              </Button>
            </div>
            {notifications.map((n) => (
              <div key={n.id} className="notification-item">
                <p>{n.title}</p>
                <small>
                  {n.description}
                  <br />
                  {n.time}
                </small>
              </div>
            ))}
          </div>
        )}
        <main className="workspace">
          {children}
          <footer className="workspace-footer">
            <span>© 2026 SPIDEY TRACKER · CENTRO DE GEORREFERENCIACIÓN</span>
            <span className="flex items-center gap-2">
              <i className="status-dot" />
              DATOS DE DEMOSTRACIÓN · V.1.0.0
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
