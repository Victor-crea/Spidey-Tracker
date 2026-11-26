# Spidey Tracker (GeoTracker)

Frontend (React + Vite vía TanStack Start) con mapa Leaflet, tema Spider-Man y datos simulados. Todavía **no hay backend, MongoDB ni Express**: los servicios en `src/services/` devuelven Promises simuladas y están listos para sustituirse por llamadas REST.

## Desarrollo
```sh
npm install   # o bun install
npm run dev
npm run test
```

## Usuario de prueba (solo demo)
- Correo: `peter@dailybugle.demo`
- Contraseña: `Telarana2026`

Sin iniciar sesión no se puede entrar a las vistas internas. Credenciales incorrectas y correos duplicados muestran un mensaje claro.

## Pantallas
- `/`: dashboard, estadísticas, mapa y tabla.
- `/mapa`: mapa con filtros, marcadores y zonas.
- `/incidencias` (Alertas): búsqueda, tabla, exportación CSV y CRUD de ubicaciones.
- `/categorias` (Tipos de amenaza), `/prioridades` (Sentido arácnido) y `/villanos`: los 3 CRUD internos. Las alertas referencian categoría, prioridad y villano por id (equivale a ObjectId + populate).
- `/usuarios` (Aliados): roles y estado de usuarios simulados.
- `/perfil`: datos personales, avatar y preferencias.
- `/login` y `/registro`: formularios validados con sesión simulada.

## Datos y organización
Los archivos `src/mock/` contienen los datos de incidencias, categorías, prioridades, usuarios, notificaciones y zonas. Los cambios viven en la caché en memoria de TanStack Query y se comparten entre las vistas; recargar la página restaura los datos iniciales. El perfil, comentarios y preferencias también son simulados.

Las pantallas reutilizables se agrupan por funcionalidad en `src/features/`; las páginas están en `src/routes/`, como requiere TanStack Router, la navegación propia de la plataforma. React Router DOM no se utiliza. Los controles reutilizables están en `src/components/`, el estado en `src/context/`, y los tipos y validaciones en `src/types/` y `src/utils/`.

## Mapa
React Leaflet y Leaflet Geoman permiten crear, editar y eliminar zonas (polígonos y rectángulos) con nombre. Se representan como GeoJSON Polygon en orden [longitud, latitud] (`src/utils/geojson.ts`). Selecciona **Zonas** para desplegar las herramientas. El botón **+** del mapa inicia un registro en la ubicación seleccionada. Los marcadores se editan directamente en su popup (nombre, descripción y categoría) o con el formulario completo. La localización requiere el permiso del navegador.

El mapa oscuro y el claro usan OpenFreeMap, con atribución visible. Las teselas y tipografías son los únicos recursos externos; no se conecta ninguna API de negocio. El mapa necesita conexión a internet.

## Conexión REST futura
`src/services/api.ts` deja preparado un cliente Axios sin ejecutar peticiones. `authService`, `incidentService`, `categoryService`, `priorityService` y `userService` devuelven Promises simuladas. Sustituye esas implementaciones por llamadas REST y cambia `storeOptions.queryFn` para cargar el estado de la API. La validación de Zod se ejecuta antes de las operaciones simuladas; el futuro servidor deberá validar de forma independiente y aplicar permisos reales.

La aplicación mantiene React, TypeScript, Vite, Tailwind CSS, React Hook Form, Zod, TanStack Query, Axios, Framer Motion y Lucide, dentro de la base TanStack Start de la plataforma.

## Pendiente 
- Backend Node + Express (config, models, routes, services, middlewares, utils) y MongoDB Atlas con Mongoose.
- Contraseñas cifradas con bcrypt y `.env` / `.env.example` (aquí la contraseña demo vive en `authService.ts` solo para la demo).
- Ubicaciones como GeoJSON Point `[lng, lat]` y zonas como Polygon con índice 2dsphere; filtros resueltos en el backend (`?search=&category=`).
- Persistencia real de zonas y alertas (hoy se reinician al recargar) y despliegue público.
