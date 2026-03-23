import { GoogleGenAI, Type } from "@google/genai";
import { ClinicalAnalysis, Note } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeClinicalNote(rawText: string): Promise<ClinicalAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analiza la siguiente nota clínica desordenada y estructúrala en formato SOAP (Subjetivo, Objetivo, Análisis, Plan). 
    Además, detecta el nivel de riesgo (Bajo, Medio, Alto) y sugiere un diagnóstico preliminar basado en DSM-5/CIE-11 si es posible.
    Extrae también el sentimiento predominante y 5 palabras clave.
    
    Nota: ${rawText}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          soap: {
            type: Type.OBJECT,
            properties: {
              s: { type: Type.STRING, description: "Subjetivo" },
              o: { type: Type.STRING, description: "Objetivo" },
              a: { type: Type.STRING, description: "Análisis" },
              p: { type: Type.STRING, description: "Plan" },
            },
            required: ["s", "o", "a", "p"]
          },
          riskLevel: { type: Type.STRING, enum: ["Bajo", "Medio", "Alto"] },
          riskReason: { type: Type.STRING },
          suggestedDiagnosis: { type: Type.STRING },
          sentiment: { type: Type.STRING },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["soap", "riskLevel", "sentiment", "keywords"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function generateClinicalSummary(notes: Note[]): Promise<string> {
  const notesText = notes.map(n => `[${n.date}]: ${n.content}`).join("\n---\n");
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Genera un resumen clínico profesional de los últimos 3 meses basado en las siguientes notas de evolución. 
    El resumen debe ser apto para un reporte de referencia médica, destacando avances, temas recurrentes y estado actual.
    
    Notas:
    ${notesText}`,
    config: {
      systemInstruction: "Eres una Psicóloga Clínica experta en redacción de reportes bajo la NOM-024-SSA3-2012."
    }
  });

  return response.text || "";
}

export async function generatePatientFollowUp(patientName: string, nextAppointment: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Genera un mensaje de seguimiento cálido y profesional para el paciente ${patientName}. 
    Recuérdale su próxima cita el ${nextAppointment}. El tono debe ser empático pero ejecutivo.`,
  });

  return response.text || "";
}
