import { describe, it, expect, vi, afterEach } from "vitest";
import { filterIncidents, incidentSchema, parseFilters } from "@/utils/incidents";
import { incidents } from "@/mock/incidents";
import { loginSchema, registerSchema, authService } from "@/services/authService";
import { api } from "@/services/api";
import { fromApiIncident, toApiIncident, type ApiIncident } from "@/services/adapters";
import { toQueryParams } from "@/services/incidentService";
import { getSession, getToken, clearSession } from "@/context/session";
import { toGeoJSONPoint, latLngsToPolygon } from "@/utils/geojson";

describe("Shared incident filters", () => {
  it("searches by incident name", () => {
    expect(filterIncidents(incidents, { q: "DUENDE VERDE" }).map((i) => i.id)).toEqual(["INC-001"]);
  });
  it("filters categories", () => {
    expect(filterIncidents(incidents, { category: "cat-2" }).map((i) => i.id)).toEqual([
      "INC-005",
      "INC-007",
    ]);
  });
  it("filters status", () => {
    expect(filterIncidents(incidents, { status: "Neutralizada" }).map((i) => i.id)).toEqual([
      "INC-005",
      "INC-011",
    ]);
  });
  it("filters priority", () => {
    expect(filterIncidents(incidents, { priority: "pri-1" }).map((i) => i.id)).toEqual([
      "INC-001",
      "INC-003",
      "INC-007",
      "INC-012",
    ]);
  });
  it("filters responsible user", () => {
    expect(filterIncidents(incidents, { user: "usr-1" }).map((i) => i.id)).toEqual([
      "INC-001",
      "INC-003",
      "INC-012",
    ]);
  });
  it("filters dates and intersects conditions", () => {
    expect(
      filterIncidents(incidents, {
        date: "2026-11-20",
        category: "cat-3",
        status: "En persecución",
      }).map((i) => i.id),
    ).toEqual(["INC-002"]);
  });
  it("filters by villain reference", () => {
    expect(filterIncidents(incidents, { villain: "vil-3" }).map((i) => i.id)).toEqual(["INC-003"]);
  });
  it("parses URL pagination", () => {
    expect(parseFilters({ page: "2", q: "Venom" })).toEqual({ page: 2, q: "Venom" });
  });
});
describe("Mock form validation", () => {
  const row = incidents[0];
  it("rejects invalid geographic coordinates", () => {
    expect(incidentSchema.safeParse({ ...row, lat: 91 }).success).toBe(false);
    expect(incidentSchema.safeParse({ ...row, lng: -181 }).success).toBe(false);
  });
  it("requires a name and description", () => {
    expect(incidentSchema.safeParse({ ...row, name: "", description: "" }).success).toBe(false);
  });
  it("requires a valid email for simulated login", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "test12345" }).success).toBe(
      false,
    );
  });
  it("requires matching passwords for simulated registration", () => {
    expect(
      registerSchema.safeParse({
        name: "Test User",
        email: "test@example.com",
        password: "test12345",
        confirm: "different",
      }).success,
    ).toBe(false);
  });
});
describe("GeoJSON (orden [longitud, latitud])", () => {
  it("guarda ubicaciones como Point [lng, lat]", () => {
    expect(toGeoJSONPoint({ lat: 40.7, lng: -73.9 })).toEqual({
      type: "Point",
      coordinates: [-73.9, 40.7],
    });
  });
  it("cierra el polígono y usa [lng, lat]", () => {
    const poly = latLngsToPolygon([
      { lat: 1, lng: 2 },
      { lat: 3, lng: 4 },
      { lat: 5, lng: 6 },
    ]);
    expect(poly.coordinates[0]?.[0]).toEqual([2, 1]);
    expect(poly.coordinates[0]?.at(-1)).toEqual([2, 1]);
  });
});
describe("Autenticación contra la API", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    clearSession();
  });
  it("guarda el token y el usuario al iniciar sesión", async () => {
    const user = {
      id: "u1",
      name: "Peter Parker",
      email: "p@x.com",
      role: "Spider-Man",
      initials: "PP",
      active: true,
    };
    vi.spyOn(api, "post").mockResolvedValue({ data: { token: "jwt-123", user } });
    const result = await authService.signIn({ email: "p@x.com", password: "Telarana2026" });
    expect(result.name).toBe("Peter Parker");
    expect(getToken()).toBe("jwt-123");
    expect(getSession()?.id).toBe("u1");
  });
  it("no guarda sesión si el servidor responde 401", async () => {
    vi.spyOn(api, "post").mockRejectedValue(new Error("401"));
    await expect(
      authService.signIn({ email: "p@x.com", password: "incorrecta1" }),
    ).rejects.toThrow();
    expect(getToken()).toBeNull();
  });
  it("cerrar sesión borra el token", async () => {
    vi.spyOn(api, "post").mockResolvedValue({
      data: {
        token: "t",
        user: {
          id: "u1",
          name: "A B C",
          email: "a@b.com",
          role: "Aliado",
          initials: "AB",
          active: true,
        },
      },
    });
    await authService.signIn({ email: "a@b.com", password: "12345678" });
    await authService.signOut();
    expect(getToken()).toBeNull();
  });
});
describe("Adaptadores API <-> frontend", () => {
  const apiIncident: ApiIncident = {
    id: "a1",
    name: "Venom en Central Park",
    description: "Descripción suficientemente larga",
    status: "Detectada",
    date: "2026-11-20",
    location: { type: "Point", coordinates: [-73.9654, 40.7829] },
    category: { id: "c1" },
    priority: { id: "p1" },
    villain: null,
    user: { id: "u1" },
  };
  it("convierte GeoJSON [lng, lat] a lat/lng y los populate a ids", () => {
    const i = fromApiIncident(apiIncident);
    expect(i.lat).toBe(40.7829);
    expect(i.lng).toBe(-73.9654);
    expect(i.category).toBe("c1");
    expect(i.villain).toBe("");
  });
  it("envía la ubicación como Point [lng, lat] y el villano vacío como null", () => {
    const body = toApiIncident({ ...fromApiIncident(apiIncident) });
    expect(body.location).toEqual({ type: "Point", coordinates: [-73.9654, 40.7829] });
    expect(body.villain).toBeNull();
  });
  it("manda los filtros como query params del backend", () => {
    expect(toQueryParams({ q: "venom", category: "c1", status: "" })).toEqual({
      search: "venom",
      category: "c1",
      priority: undefined,
      villain: undefined,
      user: undefined,
      status: undefined,
      date: undefined,
    });
  });
});
