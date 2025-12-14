import { GoogleGenAI, Type } from "@google/genai";
import { Lead, LeadStatus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSyntheticLeads = async (
  quantity: number,
  resortType: string
): Promise<Lead[]> => {
  try {
    const model = "gemini-2.5-flash";
    
    // We strictly use Type.OBJECT and Type.ARRAY for structured JSON output
    // The prompt explicitly asks for realistic but FICTIONAL data to ensure safety compliance.
    const prompt = `
      Generate ${quantity} realistic, but fictional, timeshare owner profiles.
      Context: These are leads for a timeshare resale or exit program.
      Target Resort Type: ${resortType}.
      
      For each profile:
      - Generate a realistic US first and last name.
      - Generate a realistic looking US phone number (use 555 area code or similar fictional patterns if possible, but make it look like a real US mobile number).
      - Generate a fictional resort name that sounds like a ${resortType} resort (e.g., "Grand Azure", "Mystic Dunes").
      - Assign a random estimated value between $150 and $500 based on the "quality" of the lead.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              firstName: { type: Type.STRING },
              lastName: { type: Type.STRING },
              phone: { type: Type.STRING },
              email: { type: Type.STRING },
              resortInterest: { type: Type.STRING },
              estimatedValue: { type: Type.NUMBER },
            },
            required: ["firstName", "lastName", "phone", "resortInterest", "estimatedValue"],
          },
        },
      },
    });

    const rawLeads = JSON.parse(response.text || "[]");

    // Hydrate with client-side properties
    return rawLeads.map((l: any) => ({
      ...l,
      id: crypto.randomUUID(),
      status: LeadStatus.NEW,
      generatedDate: new Date().toISOString(),
      notes: 'AI Generated Source',
    }));

  } catch (error) {
    console.error("Failed to generate leads:", error);
    throw error;
  }
};