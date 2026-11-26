# Spidey Tracker — Backend

API REST con **Node.js + Express + MongoDB Atlas (Mongoose)**.

## Ejecutar localmente
```sh
npm install
cp .env.example .env      # en Windows: copy .env.example .env
# edita .env con tu cadena de MongoDB Atlas y un JWT_SECRET
npm run seed              # (opcional) carga datos de ejemplo y el usuario de prueba
npm run dev               # http://localhost:4000
npm test                  # pruebas que no requieren base de datos
```
Usuario de prueba creado por el seed: `peter@dailybugle.demo` / `Telarana2026`.
⚠ `npm run seed` **borra** las colecciones de la base indicada en `MONGODB_URI`.

## MongoDB Atlas (resumen)
1. Crea un clúster gratuito y un usuario de base de datos.
2. En *Network Access* permite tu IP (para Render, `0.0.0.0/0`).
3. Copia la cadena de conexión a `MONGODB_URI` (incluye el nombre de la base, ej. `/spidey-tracker`).

## Estructura
```
src/
├── config/        env.js (variables), db.js (conexión)
├── models/        User, Category, Priority, Villain, Incident (Point), Zone (Polygon)
├── routes/        solo reciben la petición y llaman al servicio
├── services/      lógica y operaciones con MongoDB (uno por entidad)
├── middlewares/   auth (JWT), validate, notFound, errorHandler
├── validators/    esquemas Zod de entrada
└── utils/         AppError, asyncHandler, geojson, seed
```

## Endpoints (todos bajo `/api`; excepto `health` y `auth`, requieren `Authorization: Bearer <token>`)
| Método | Ruta | Descripción | Códigos |
|---|---|---|---|
| GET | `/health` | Estado del servicio | 200 |
| POST | `/auth/register` | Crear cuenta (contraseña con bcrypt, correo único) | 201, 400 |
| POST | `/auth/login` | Iniciar sesión → `{ token, user }` | 200, 400, 401 |
| GET | `/auth/me` | Usuario de la sesión | 200, 401 |
| GET/POST | `/categories`, `/priorities`, `/villains` | Listar / crear | 200, 201, 400, 401 |
| GET/PUT/DELETE | `/categories/:id` (igual para priorities y villains) | Ver / editar / eliminar (400 si tiene alertas asociadas) | 200, 400, 401, 404 |
| GET | `/incidents?search=&category=&priority=&villain=&user=&status=&date=` | Listar con filtros (resueltos en MongoDB, con `populate`) | 200, 400, 401 |
| POST | `/incidents` | Crear alerta | 201, 400, 401 |
| GET/PUT/DELETE | `/incidents/:id` | Ver / editar / eliminar | 200, 400, 401, 404 |
| GET/POST | `/zones` | Listar / crear zona | 200, 201, 400, 401 |
| DELETE | `/zones/:id` | Eliminar zona | 200, 400, 401, 404 |
| GET | `/users` | Listar usuarios | 200, 401 |
| PATCH | `/users/:id` | Cambiar `role` / `active` | 200, 400, 401, 404 |

### Formato GeoJSON (siempre `[longitud, latitud]`)
Alerta (`POST /incidents`):
```json
{
  "name": "Venom acecha en Central Park",
  "description": "Un simbionte fue visto cerca del estanque.",
  "category": "<id>", "priority": "<id>", "villain": "<id o vacío>",
  "status": "Detectada", "date": "2026-11-20",
  "location": { "type": "Point", "coordinates": [-73.9654, 40.7829] }
}
```
Zona (`POST /zones`):
```json
{
  "name": "Territorio de Spidey",
  "geometry": { "type": "Polygon", "coordinates": [[[-74.0, 40.75], [-73.97, 40.75], [-73.97, 40.76], [-74.0, 40.75]]] }
}
```
El polígono debe estar **cerrado** (primer y último punto iguales). `Incident.location` y `Zone.geometry` tienen índice `2dsphere`.

Errores: `{ "status": "error", "message": "...", "details": [...] }`.

## Despliegue (Render)
- *Root Directory*: `Backend` · *Build*: `npm install` · *Start*: `npm start`
- Variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` (URL del frontend en Vercel/Netlify).
