import { describe, it, expect } from "vitest";
import { filterIncidents, incidentSchema, parseFilters } from "@/utils/incidents";
import { incidents } from "@/mock/incidents";
import {
  loginSchema,
  registerSchema,
  authService,
  AuthError,
  DEMO_PASSWORD,
} from "@/services/authService";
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
describe("Autenticación simulada", () => {
  it("rechaza credenciales incorrectas con 401", async () => {
    await expect(
      authService.signIn({ email: "peter@dailybugle.demo", password: "incorrecta1" }),
    ).rejects.toMatchObject({ status: 401 });
  });
  it("acepta al usuario de prueba", async () => {
    const user = await authService.signIn({
      email: "peter@dailybugle.demo",
      password: DEMO_PASSWORD,
    });
    expect(user.name).toBe("Peter Parker");
  });
  it("no permite correos duplicados al registrarse", async () => {
    const input = {
      name: "Otro Peter",
      email: "peter@dailybugle.demo",
      password: DEMO_PASSWORD,
      confirm: DEMO_PASSWORD,
    };
    await expect(authService.signUp(input)).rejects.toBeInstanceOf(AuthError);
  });
});
