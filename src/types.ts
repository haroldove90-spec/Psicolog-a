export type Role = "Especialista" | "Asistente";

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface Sociodemographics {
  gender: string;
  occupation: string;
  maritalStatus: string;
}

export interface ClinicalEvaluation {
  reasonForConsultation: string;
  problemHistory: string;
  familyHistory: string;
  mentalExam: string;
  personalHistory: string;
}

export interface TreatmentPlan {
  diagnosis: string; // CIE-11 / DSM-5
  objectives: string[];
  techniques: string[];
  psychofarmacos?: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  status: "Activo" | "En Riesgo" | "Alta" | "Pendiente";
  sociodemographics: Sociodemographics;
  emergencyContact: EmergencyContact;
  consentSigned: boolean;
  evaluation?: ClinicalEvaluation;
  treatmentPlan?: TreatmentPlan;
  riskLevel: "Bajo" | "Medio" | "Alto";
  keywords: string[];
  sentimentScore: number; // -1 to 1
  lastSession: string;
}

export interface Note {
  id: string;
  patientId: string;
  date: string;
  content: string;
  author: string;
  type: "Evolución" | "Evaluación" | "Plan" | "SOAP";
  sentiment?: string;
  keywords?: string[];
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  type: "Primera Vez" | "Seguimiento" | "Emergencia";
  status: "Programada" | "Completada" | "Cancelada";
}

export interface Transaction {
  id: string;
  patientId: string;
  patientName: string;
  amount: number;
  date: string;
  status: "Pagado" | "Pendiente";
  concept: string;
}

export interface ClinicalDocument {
  id: string;
  patientId: string;
  name: string;
  type: "Laboratorio" | "Psicometría" | "Referencia";
  uploadDate: string;
  url: string;
}

export interface ClinicalAnalysis {
  soap: {
    s: string;
    o: string;
    a: string;
    p: string;
  };
  riskLevel: "Bajo" | "Medio" | "Alto";
  riskReason?: string;
  suggestedDiagnosis?: string;
  sentiment?: string;
  keywords?: string[];
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  timestamp: string;
  ip: string;
  resource: string;
  status: "Éxito" | "Advertencia" | "Fallo";
}
