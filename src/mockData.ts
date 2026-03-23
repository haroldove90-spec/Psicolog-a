import { Patient, Appointment, Transaction, ClinicalDocument, Note, AuditLog } from "./types";

export const MOCK_PATIENTS: Patient[] = [
  {
    id: "p1",
    name: "Juan Pérez",
    age: 34,
    status: "Activo",
    sociodemographics: { gender: "Masculino", occupation: "Ingeniero", maritalStatus: "Casado" },
    emergencyContact: { name: "María Pérez", relationship: "Esposa", phone: "555-0101" },
    consentSigned: true,
    riskLevel: "Bajo",
    keywords: ["ansiedad", "trabajo", "insomnio"],
    sentimentScore: -0.2,
    lastSession: "2026-03-20"
  },
  {
    id: "p2",
    name: "María García",
    age: 28,
    status: "En Riesgo",
    sociodemographics: { gender: "Femenino", occupation: "Estudiante", maritalStatus: "Soltera" },
    emergencyContact: { name: "José García", relationship: "Padre", phone: "555-0102" },
    consentSigned: true,
    riskLevel: "Alto",
    keywords: ["depresión", "ideación", "aislamiento"],
    sentimentScore: -0.8,
    lastSession: "2026-03-22"
  },
  {
    id: "p3",
    name: "Carlos Ruiz",
    age: 45,
    status: "Alta",
    sociodemographics: { gender: "Masculino", occupation: "Abogado", maritalStatus: "Divorciado" },
    emergencyContact: { name: "Ana Ruiz", relationship: "Hermana", phone: "555-0103" },
    consentSigned: true,
    riskLevel: "Bajo",
    keywords: ["duelo", "superación", "resiliencia"],
    sentimentScore: 0.5,
    lastSession: "2026-02-15"
  }
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  { id: "a1", patientId: "p1", patientName: "Juan Pérez", date: "2026-03-23", time: "10:00", type: "Seguimiento", status: "Programada" },
  { id: "a2", patientId: "p2", patientName: "María García", date: "2026-03-23", time: "12:00", type: "Emergencia", status: "Programada" },
  { id: "a3", patientId: "p4", patientName: "Nuevo Paciente", date: "2026-03-24", time: "09:00", type: "Primera Vez", status: "Programada" }
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: "t1", patientId: "p1", patientName: "Juan Pérez", amount: 1200, date: "2026-03-20", status: "Pagado", concept: "Sesión Terapia" },
  { id: "t2", patientId: "p2", patientName: "María García", amount: 1200, date: "2026-03-22", status: "Pendiente", concept: "Sesión Emergencia" }
];

export const MOCK_DOCUMENTS: ClinicalDocument[] = [
  { id: "d1", patientId: "p1", name: "Laboratorio Sangre.pdf", type: "Laboratorio", uploadDate: "2026-03-15", url: "#" },
  { id: "d2", patientId: "p2", name: "Test Hamilton.pdf", type: "Psicometría", uploadDate: "2026-03-21", url: "#" }
];

export const MOCK_NOTES: Note[] = [
  {
    id: "n1",
    patientId: "p1",
    date: "2026-03-20",
    content: "S: Refiere mejora en el sueño.\nO: Se observa más relajado.\nA: Progreso positivo en manejo de ansiedad.\nP: Continuar con técnicas de respiración.",
    author: "Dra. Elena Valenzuela",
    type: "Evolución",
    sentiment: "Positivo",
    keywords: ["sueño", "relajación"]
  }
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: "log1",
    userId: "u1",
    userName: "Dra. Elena Valenzuela",
    action: "Acceso a Expediente Clínico",
    timestamp: "2026-03-23 08:30:12",
    ip: "192.168.1.45",
    resource: "Paciente: Juan Pérez",
    status: "Éxito"
  },
  {
    id: "log2",
    userId: "u2",
    userName: "Asistente Administrativo",
    action: "Intento de Acceso No Autorizado",
    timestamp: "2026-03-23 08:35:45",
    ip: "192.168.1.46",
    resource: "Notas Clínicas: María García",
    status: "Fallo"
  },
  {
    id: "log3",
    userId: "u1",
    userName: "Dra. Elena Valenzuela",
    action: "Generación de Resumen IA",
    timestamp: "2026-03-23 08:40:00",
    ip: "192.168.1.45",
    resource: "Paciente: María García",
    status: "Éxito"
  },
  {
    id: "log4",
    userId: "u1",
    userName: "Dra. Elena Valenzuela",
    action: "Modificación de Plan de Tratamiento",
    timestamp: "2026-03-23 08:42:15",
    ip: "192.168.1.45",
    resource: "Paciente: Juan Pérez",
    status: "Éxito"
  }
];
