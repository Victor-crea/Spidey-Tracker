// Carga datos de ejemplo y el usuario de prueba.  Uso: npm run seed
// ⚠ Borra las colecciones de la base indicada en MONGODB_URI antes de insertar.
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { Category } from "../models/Category.js";
import { Priority } from "../models/Priority.js";
import { Villain } from "../models/Villain.js";
import { Incident } from "../models/Incident.js";
import { Zone } from "../models/Zone.js";

const DEMO_PASSWORD = "Telarana2026";

const users = [
  ["Peter Parker", "peter@dailybugle.demo", "Spider-Man", true],
  ["Miles Morales", "miles@dailybugle.demo", "Aliado", true],
  ["Gwen Stacy", "gwen@dailybugle.demo", "Aliado", true],
  ["Mary Jane Watson", "mj@dailybugle.demo", "Analista", true],
  ["Ned Leeds", "ned@dailybugle.demo", "Aliado", false],
  ["Peni Parker", "peni@dailybugle.demo", "Analista", true],
];
const categories = [
  ["Combate urbano", "Peleas contra supervillanos en las calles de Nueva York", "red"],
  ["Rescate civil", "Ciudadanos, puentes y trenes que necesitan a tu vecino amigable", "blue"],
  ["Robo y crimen", "Asaltos, bandas y actividad del crimen organizado", "amber"],
  ["Tecnología Oscorp", "Experimentos, drones y armamento fuera de control", "green"],
  ["Anomalía multiversal", "Portales, glitches y visitantes de otras Tierras", "cyan"],
];
const priorities = [
  ["Hormigueo extremo", "El sentido arácnido grita: actuar ya", "red"],
  ["Amenaza alta", "Intervención preferente", "amber"],
  ["Amenaza media", "Patrullaje regular", "cyan"],
  ["Vecino amigable", "Atención programada", "green"],
];
const villains = [
  ["Duende Verde", "Norman Osborn, planeador y bombas calabaza", "green"],
  ["Doctor Octopus", "Otto Octavius, cuatro brazos mecánicos", "amber"],
  ["Venom", "Simbionte alienígena, obsesionado con Spider-Man", "blue"],
  ["Electro", "Max Dillon, controla la electricidad de la ciudad", "cyan"],
  ["El Buitre", "Adrian Toomes, ladrón con traje alado", "amber"],
  ["El Lagarto", "Curt Connors transformado en reptil", "green"],
  ["Kingpin", "Wilson Fisk, cabeza del crimen en Hell's Kitchen", "red"],
  ["Sandman", "Flint Marko, cuerpo de arena", "amber"],
];
// [nombre, descripción, categoría, prioridad, villano, estado, héroe, fecha, lat, lng]
const incidents = [
  ["Duende Verde sobrevuela Queensboro Bridge", "El Duende Verde lanza bombas calabaza sobre el puente. El tráfico está detenido y hay civiles atrapados en sus autos.", "Combate urbano", "Hormigueo extremo", "Duende Verde", "Detectada", "Peter Parker", "2026-11-20", 40.757, -73.9544],
  ["Doctor Octopus asalta un banco en Wall Street", "Octavius abrió la bóveda con sus tentáculos mecánicos y retiene a empleados en el piso principal.", "Robo y crimen", "Amenaza alta", "Doctor Octopus", "En persecución", "Miles Morales", "2026-11-20", 40.7074, -74.0113],
  ["Venom acecha en Central Park", "Un simbionte fue visto cerca del estanque. Varios corredores reportan sombras negras entre los árboles.", "Combate urbano", "Hormigueo extremo", "Venom", "Detectada", "Peter Parker", "2026-11-20", 40.7829, -73.9654],
  ["Electro apaga Times Square", "Un apagón total dejó sin energía las pantallas gigantes. Electro absorbe la corriente de la red.", "Combate urbano", "Amenaza alta", "Electro", "En persecución", "Gwen Stacy", "2026-11-19", 40.758, -73.9855],
  ["Rescate de gato en Forest Hills", "Un gatito atorado en un árbol fue rescatado y devuelto a su dueña con una telaraña de cortesía.", "Rescate civil", "Vecino amigable", null, "Neutralizada", "Mary Jane Watson", "2026-11-19", 40.7196, -73.8448],
  ["El Buitre roba en Brooklyn Navy Yard", "El Buitre se llevó piezas de tecnología Chitauri desde un almacén del astillero.", "Robo y crimen", "Amenaza alta", "El Buitre", "Detectada", "Gwen Stacy", "2026-11-19", 40.7005, -73.9714],
  ["Telaraña colapsada en el Puente de Brooklyn", "Una red de telarañas cedió con el peso de un autobús escolar. Se requiere evacuación inmediata.", "Rescate civil", "Hormigueo extremo", null, "Detectada", "Peni Parker", "2026-11-18", 40.7061, -73.9969],
  ["El Lagarto en las alcantarillas de Chinatown", "Rastros de escamas y rugidos bajo Canal Street. Curt Connors podría estar fuera de control.", "Combate urbano", "Amenaza media", "El Lagarto", "En persecución", "Miles Morales", "2026-11-18", 40.7158, -73.997],
  ["Dron de Oscorp fuera de control en Midtown", "Un dron experimental sobrevuela edificios de oficinas sin piloto ni autorización.", "Tecnología Oscorp", "Amenaza media", null, "Detectada", "Mary Jane Watson", "2026-11-17", 40.7549, -73.984],
  ["Kingpin reúne a su banda en Hell's Kitchen", "Reunión sospechosa de camionetas negras frente a un restaurante de lujo. Se esperan negociaciones ilegales.", "Robo y crimen", "Amenaza media", "Kingpin", "Detectada", "Gwen Stacy", "2026-11-17", 40.7638, -73.9918],
  ["Sandman invade la playa de Coney Island", "Flint Marko fue contenido con una aspiradora industrial y entregado a las autoridades.", "Combate urbano", "Vecino amigable", "Sandman", "Neutralizada", "Peni Parker", "2026-11-16", 40.5749, -73.9859],
  ["Portal multiversal en Greenwich Village", "Se abrió una grieta en plena calle. Una versión alternativa de Peter pide ayuda para volver a casa.", "Anomalía multiversal", "Hormigueo extremo", null, "Detectada", "Peter Parker", "2026-11-16", 40.7336, -74.0027],
];

await connectDB();
await Promise.all([User, Category, Priority, Villain, Incident, Zone].map((M) => M.deleteMany({})));
// Los índices únicos (con collation) se crean al sincronizar
await Promise.all([User, Category, Priority, Villain, Incident, Zone].map((M) => M.syncIndexes()));

const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
const userDocs = await User.insertMany(users.map(([name, email, role, active]) => ({ name, email, role, active, password: hash })));
const categoryDocs = await Category.insertMany(categories.map(([name, description, color]) => ({ name, description, color })));
const priorityDocs = await Priority.insertMany(priorities.map(([name, description, color]) => ({ name, description, color })));
const villainDocs = await Villain.insertMany(villains.map(([name, description, color]) => ({ name, description, color })));

const idOf = (docs, name) => docs.find((d) => d.name === name)?.id;
await Incident.insertMany(
  incidents.map(([name, description, category, priority, villain, status, user, date, lat, lng]) => ({
    name,
    description,
    status,
    date: new Date(`${date}T12:00:00.000Z`),
    location: { type: "Point", coordinates: [lng, lat] }, // [longitud, latitud]
    category: idOf(categoryDocs, category),
    priority: idOf(priorityDocs, priority),
    villain: villain ? idOf(villainDocs, villain) : null,
    user: idOf(userDocs, user),
  })),
);

await Zone.create({
  name: "Territorio de Spidey: Midtown",
  createdBy: idOf(userDocs, "Peter Parker"),
  geometry: {
    type: "Polygon",
    coordinates: [[[-73.9965, 40.7485], [-73.9735, 40.7485], [-73.9735, 40.7625], [-73.9965, 40.7625], [-73.9965, 40.7485]]],
  },
});

console.log("Datos de ejemplo cargados.");
console.log(`Usuario de prueba: peter@dailybugle.demo / ${DEMO_PASSWORD}`);
await mongoose.disconnect();
