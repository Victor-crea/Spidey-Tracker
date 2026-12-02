# 🕷️ Spidey Tracker

Aplicación web de **sistemas georreferenciados** inspirada en el Spidey Tracker de Spider-Man. Permite registrar alertas arácnidas (villanos, rescates y anomalías) sobre un mapa de Nueva York, dibujar zonas de patrulla y administrar el catálogo de amenazas. La ubicación geográfica es el eje de la solución: cada alerta y cada zona son datos GeoJSON guardados en MongoDB.

Proyecto final de **Aplicación de Sistemas Georreferenciados** · Universidad La Salle Bajío.

## 🌐 Aplicación publicada

| Parte | Enlace |
|---|---|
| **Frontend (aplicación)** | https://sp-7f806d6e20dd4055ba4cee9df8aeff18.ecs.us-east-1.on.aws |
| **Backend (API REST)** | https://sp-e070e07e97984ac9b74a929c3b4b9891.ecs.us-east-1.on.aws |
| **Estado de la API** | https://sp-e070e07e97984ac9b74a929c3b4b9891.ecs.us-east-1.on.aws/api/health |
| **Base de datos** | MongoDB Atlas |

### Usuario de prueba (con datos ya cargados)

| Correo | Contraseña |
|---|---|
| `peter@dailybugle.demo` | `Telarana2026` |

Con este usuario se puede revisar toda la aplicación sin registrarse: ya hay 12 alertas en Nueva York, 5 tipos de amenaza, 4 niveles de sentido arácnido, 8 villanos y una zona de ejemplo. También se puede crear una cuenta nueva desde **Regístrate**.

---

## Problemática y solución

Las amenazas en una ciudad grande ocurren en lugares concretos, y quien responde necesita saber **dónde** pasa cada cosa, qué tan grave es y quién la causa. Sin un mapa, esa información queda dispersa en listas.

Spidey Tracker la concentra en un mapa interactivo:

- Cada alerta se registra con un clic en el mapa, con coordenadas exactas.
- Las alertas se clasifican por **tipo de amenaza**, **nivel de sentido arácnido** y **villano responsable**.
- Las **zonas de patrulla** se dibujan como polígonos, se nombran y quedan guardadas.
- Una tabla en tiempo real y un panel de filtros permiten encontrar cualquier alerta rápidamente.

---

## Tecnologías

| Capa | Herramientas |
|---|---|
| Frontend | React + Vite (TanStack Start), TypeScript, Tailwind CSS, React Hook Form + Zod, TanStack Query, Axios |
| Mapa | **Leaflet** (react-leaflet) y **Leaflet-Geoman** para el trazo de zonas; teselas vectoriales OpenFreeMap |
| Backend | Node.js + Express, arquitectura por capas |
| Base de datos | **MongoDB Atlas** con Mongoose (GeoJSON `Point` y `Polygon`, índice `2dsphere`) |
| Seguridad | bcrypt (contraseñas cifradas), JWT, validación con Zod, credenciales solo en `.env` |
| Despliegue | Frontend y backend en la nube (enlaces arriba) · base de datos en MongoDB Atlas |

---

## Cumplimiento de la rúbrica

| Requerimiento | Cómo se cumple | Dónde verlo |
|---|---|---|
| **Inicio de sesión** (10) | Vista propia de login. El backend compara la contraseña con su hash bcrypt guardado en MongoDB y responde `401` con un mensaje claro si los datos son incorrectos. Sin sesión, las vistas internas redirigen al login y la API responde `401`. | `/login` |
| **Registro de usuarios** (10) | Se crea la cuenta desde la pantalla de acceso, con validación de campos, contraseña cifrada y correos únicos (`400` si ya existe). | `/registro` |
| **CRUD internos** (10) | Tres CRUD completos: **Tipos de amenaza**, **Sentido arácnido** (prioridades) y **Villanos**. Las alertas los referencian por `ObjectId` y se resuelven con `populate`. | `/categorias` · `/prioridades` · `/villanos` |
| **Registro de ubicaciones exactas** (5) | Botón **+** y clic en el mapa: se captura nombre, descripción, categoría y coordenadas; se guarda como GeoJSON `Point [longitud, latitud]` y aparece con su popup. | Mapa |
| **Edición de ubicaciones** (5) | Se edita directamente en el popup del pin (nombre, descripción y categoría) y se guarda en MongoDB. | Popup → ✏️ |
| **Eliminación de ubicaciones** (5) | Se elimina desde el popup, con confirmación, y se borra de MongoDB. | Popup → 🗑️ |
| **Tabla de ubicaciones** (10) | Tabla con todos los datos (nombre, descripción, categoría por nombre, villano, estado, prioridad, héroe, fecha, latitud y longitud), sin ID. Se actualiza sin recargar al crear, editar o eliminar. | Base de mando e Incidencias |
| **Búsqueda y filtros** (10) | Búsqueda por nombre (parcial, sin importar mayúsculas), filtro por categoría y filtros extra (estado, prioridad, villano, héroe y fecha). Se resuelven **en el backend** con `?search=&category=...` y se reflejan en mapa y tabla. | Panel de filtros |
| **Trazo de zonas** (15) | Botón **Dibujar zona**: el usuario marca vértices con clics, cierra la figura en el primer punto y le pone nombre. Se guarda como GeoJSON `Polygon [longitud, latitud]`, se carga al abrir la aplicación y permanece hasta que se elimina. | Botón **Dibujar zona** |
| **Diseño de interfaz** (10) | Más de tres vistas, navegación lateral, diseño coherente con tema Spider-Man y mensajes de éxito y error visibles. | Toda la aplicación |
| **Estructura del backend** (10) | Capas `config`, `models`, `routes`, `services`, `middlewares` y `utils`, con `AppError`, 404 de rutas, `errorHandler` y códigos HTTP `200`, `201`, `400`, `401`, `404` y `500`. | `Backend/src` |

### Vistas

`/login` · `/registro` · `/` (base de mando con mapa y tabla) · `/mapa` · `/incidencias` (alertas) · `/categorias` · `/prioridades` · `/villanos` · `/usuarios` (aliados) · `/perfil`

---

## Estructura del repositorio

```
/
├── README.md
├── Frontend/                  Aplicación React
│   ├── public/                favicon, robots.txt
│   ├── .env.example           URL de la API
│   └── src/
│       ├── routes/            páginas (login, registro, mapa, alertas, catálogos...)
│       ├── features/          pantallas por funcionalidad (auth, incidents, map, catalogs)
│       ├── components/        componentes reutilizables y UI
│       ├── services/          acceso a datos (Axios → API)
│       ├── context/           estado global y sesión (token JWT)
│       ├── utils/             filtros, validación y GeoJSON
│       └── types/             tipos de TypeScript
└── Backend/                   API REST
    ├── .env.example           variables sin datos reales
    └── src/
        ├── config/            variables de entorno y conexión a MongoDB
        ├── models/            esquemas de Mongoose
        ├── routes/            reciben la petición y llaman al servicio
        ├── services/          lógica y operaciones con MongoDB (uno por entidad)
        ├── middlewares/       auth (JWT), validación, 404 y errorHandler
        ├── validators/        esquemas de validación de entrada
        └── utils/             AppError, asyncHandler, GeoJSON, seed
```

---

## Modelo de datos (MongoDB)

```
User        name, email (único), password (hash bcrypt), role, active
Category    name (único), description, color
Priority    name (único), description, color
Villain     name (único), description, color
Incident    name, description, status, date,
            location: Point [longitud, latitud]               ← índice 2dsphere
            category → Category   (ObjectId + populate)
            priority → Priority   (ObjectId + populate)
            villain  → Villain    (ObjectId + populate, opcional)
            user     → User       (usuario que la registró)
Zone        name, geometry: Polygon [[longitud, latitud], ...]  ← índice 2dsphere
            createdBy → User
```

Todas las coordenadas se guardan en orden **[longitud, latitud]**, como exige GeoJSON. Los polígonos deben estar **cerrados** (primer y último punto iguales); el backend rechaza los que no lo estén.

---

## Ejecutar localmente

### Requisitos
- Node.js 18 o superior (recomendado 22 LTS)
- Una cuenta de MongoDB Atlas con un clúster gratuito (permitir tu IP en *Network Access*)

### 1. Backend

```bash
cd Backend
npm install
cp .env.example .env        # en Windows: copy .env.example .env
```

Edita `Backend/.env` con tus datos:

```
PORT=3000
MONGODB_URI=mongodb+srv://USUARIO:CONTRASENA@CLUSTER.mongodb.net/spidey-tracker
JWT_SECRET=un_texto_largo_y_aleatorio
CLIENT_URL=http://localhost:8080
```

Carga los datos de ejemplo y arranca:

```bash
npm run seed     # ⚠ borra las colecciones de la base indicada y crea datos + usuario de prueba
npm run dev      # http://localhost:3000
```

### 2. Frontend

```bash
cd Frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:3000/api
npm run dev                 # http://localhost:8080
```

El backend debe estar encendido y con el `seed` ejecutado para iniciar sesión. `CLIENT_URL` del backend debe coincidir exactamente con la dirección del frontend.

> En Windows PowerShell antiguo no existe `&&`: ejecuta los comandos uno por línea o sepáralos con `;`.

### Pruebas

```bash
cd Backend && npm test      # validación, 401/404, reglas GeoJSON y esquemas de Mongoose
cd Frontend && npm test     # filtros, GeoJSON, autenticación y adaptadores de la API
```

---

## API REST

Todas las rutas van bajo `/api`. Excepto `health` y `auth/*`, requieren `Authorization: Bearer <token>`.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado del servicio |
| POST | `/auth/register` · `/auth/login` | Crear cuenta · iniciar sesión (devuelve `token` y `user`) |
| GET | `/auth/me` | Usuario de la sesión |
| GET/POST | `/categories` · `/priorities` · `/villains` | Listar · crear |
| GET/PUT/DELETE | `/categories/:id` (igual en las otras dos) | Ver · editar · eliminar (`400` si tiene alertas asociadas) |
| GET | `/incidents?search=&category=&priority=&villain=&user=&status=&date=` | Listar con filtros resueltos en MongoDB |
| POST/PUT/DELETE | `/incidents` · `/incidents/:id` | Crear · editar · eliminar alerta |
| GET/POST/DELETE | `/zones` · `/zones/:id` | Listar · crear · eliminar zona |
| GET/PATCH | `/users` · `/users/:id` | Listar · cambiar nombre, correo, rol o estado |

Ejemplo de alerta (`POST /api/incidents`):

```json
{
  "name": "Venom acecha en Central Park",
  "description": "Un simbionte fue visto cerca del estanque.",
  "category": "<id>", "priority": "<id>", "villain": "<id o null>",
  "status": "Detectada", "date": "2026-11-20",
  "location": { "type": "Point", "coordinates": [-73.9654, 40.7829] }
}
```

Ejemplo de zona (`POST /api/zones`), con el polígono cerrado:

```json
{
  "name": "Territorio de Spidey",
  "geometry": {
    "type": "Polygon",
    "coordinates": [[[-74.0, 40.75], [-73.97, 40.75], [-73.97, 40.76], [-74.0, 40.75]]]
  }
}
```

Los errores siempre tienen el formato `{ "status": "error", "message": "...", "details": [...] }`.

---

## Seguridad

- Las contraseñas se guardan **cifradas con bcrypt**, nunca en texto plano.
- Las credenciales y la cadena de conexión viven solo en `.env`. El repositorio incluye `.env.example` sin datos reales y `.env` está en `.gitignore`.
- Las rutas internas exigen un token JWT; sin sesión responden `401`.
- Todos los datos de entrada se validan en el servidor antes de llegar a la base de datos.
- CORS limitado a la dirección del frontend (`CLIENT_URL`).

---

## Despliegue

| Parte | Dónde está | Configuración |
|---|---|---|
| Base de datos | MongoDB Atlas | Acceso de red permitido para el backend |
| Backend | Nube (enlace en la tabla de arriba) | Variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` = URL del frontend · Comando de inicio: `npm start` |
| Frontend | Nube (enlace en la tabla de arriba) | Variable de compilación: `VITE_API_URL` = `<URL del backend>/api` |

---

## Equipo

| Integrantes | 
|---|
| Victor Alejandro Marquez Mares | 
| Daniel Solis Padierna | 
| Carlos León Chávez |
