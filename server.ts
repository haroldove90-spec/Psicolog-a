import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock database for the "Premium" demo
  let patients = [
    { id: "1", name: "Juan Pérez", age: 34, status: "Activo", lastSession: "2026-03-20" },
    { id: "2", name: "María García", age: 28, status: "En Riesgo", lastSession: "2026-03-22" },
  ];

  let notes = [
    { 
      id: "n1", 
      patientId: "1", 
      date: "2026-03-20", 
      content: "S: El paciente reporta mejoría en el sueño. O: Se observa más relajado. A: Evolución favorable. P: Continuar con técnica de respiración.",
      author: "Dra. Elena",
      type: "SOAP"
    }
  ];

  // API Routes
  app.get("/api/patients", (req, res) => {
    // In a real app, we'd check roles here
    res.json(patients);
  });

  app.get("/api/notes/:patientId", (req, res) => {
    const { patientId } = req.params;
    const patientNotes = notes.filter(n => n.patientId === patientId);
    res.json(patientNotes);
  });

  app.post("/api/notes", (req, res) => {
    const newNote = { ...req.body, id: `n${Date.now()}`, date: new Date().toISOString().split('T')[0] };
    notes.push(newNote);
    res.status(201).json(newNote);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
