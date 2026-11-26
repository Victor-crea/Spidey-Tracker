// Pruebas que NO necesitan MongoDB: validación, 401, 404, GeoJSON y esquemas de Mongoose.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";

process.env.MONGODB_URI = "mongodb://localhost:27017/test";
process.env.JWT_SECRET = "secreto_de_pruebas";

const { default: app } = await import("../src/app.js");
const { validatePolygonCoordinates, isValidPosition } = await import("../src/utils/geojson.js");
const { Incident } = await import("../src/models/Incident.js");
const { Zone } = await import("../src/models/Zone.js");

let server;
let base;
before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const call = (path, options = {}) =>
  fetch(base + path, { headers: { "Content-Type": "application/json" }, ...options });

describe("API (sin base de datos)", () => {
  it("GET /api/health responde 200", async () => {
    assert.equal((await call("/api/health")).status, 200);
  });
  it("ruta inexistente responde 404", async () => {
    const res = await call("/api/nada");
    assert.equal(res.status, 404);
    assert.equal((await res.json()).status, "error");
  });
  it("las rutas internas sin token responden 401", async () => {
    for (const path of ["/api/incidents", "/api/zones", "/api/categories", "/api/villains", "/api/priorities", "/api/users"]) {
      assert.equal((await call(path)).status, 401, path);
    }
  });
  it("token inválido responde 401", async () => {
    const res = await call("/api/incidents", { headers: { Authorization: "Bearer basura" } });
    assert.equal(res.status, 401);
  });
  it("registro con contraseña corta responde 400", async () => {
    const res = await call("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name: "Peter Parker", email: "p@x.com", password: "123" }),
    });
    assert.equal(res.status, 400);
  });
  it("login con correo inválido responde 400", async () => {
    const res = await call("/api/auth/login", { method: "POST", body: JSON.stringify({ email: "x", password: "y" }) });
    assert.equal(res.status, 400);
  });
  it("JSON mal formado responde 400", async () => {
    const res = await call("/api/auth/login", { method: "POST", body: "{malo" });
    assert.equal(res.status, 400);
  });
});

describe("GeoJSON [longitud, latitud]", () => {
  it("valida posiciones", () => {
    assert.equal(isValidPosition([-73.98, 40.75]), true);
    assert.equal(isValidPosition([40.75, -273.98]), false); // lat/lng invertidos o fuera de rango
  });
  it("exige polígonos cerrados", () => {
    const abierto = [[[0, 0], [1, 0], [1, 1], [0, 1]]];
    const cerrado = [[[0, 0], [1, 0], [1, 1], [0, 0]]];
    assert.notEqual(validatePolygonCoordinates(abierto), null);
    assert.equal(validatePolygonCoordinates(cerrado), null);
  });
});

describe("Modelos Mongoose", () => {
  const id = "507f1f77bcf86cd799439011";
  it("Incident acepta un Point válido", async () => {
    const doc = new Incident({
      name: "Venom en Central Park", description: "Descripción suficientemente larga", date: new Date(),
      location: { type: "Point", coordinates: [-73.96, 40.78] }, category: id, priority: id, user: id,
    });
    await doc.validate();
  });
  it("Incident rechaza coordenadas fuera de rango", async () => {
    const doc = new Incident({
      name: "Venom en Central Park", description: "Descripción suficientemente larga", date: new Date(),
      location: { type: "Point", coordinates: [200, 95] }, category: id, priority: id, user: id,
    });
    await assert.rejects(doc.validate());
  });
  it("Zone rechaza un polígono sin cerrar", async () => {
    const doc = new Zone({ name: "Zona", createdBy: id, geometry: { type: "Polygon", coordinates: [[[0, 0], [1, 0], [1, 1], [0, 1]]] } });
    await assert.rejects(doc.validate());
  });
});
