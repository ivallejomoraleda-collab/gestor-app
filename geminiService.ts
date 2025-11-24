import { GoogleGenAI, Type } from "@google/genai";
import { ParsedExpense, Company } from "../types";
import { ALL_CATEGORIES } from "../constants";

// Helper to construct the schema description dynamically
const companiesList = Object.values(Company).join(", ");
const categoriesDescription = Object.entries(ALL_CATEGORIES)
  .map(([comp, cats]) => `${comp}: [${cats.join(", ")}]`)
  .join("; ");

const SYSTEM_INSTRUCTION = `
You are an assistant for an expense tracker app.
Your goal is to extract structured data from natural language text (transcribed from voice).
The user will say something like "Petit Lab, extraescolares, materials, 20 euros".

Rules:
1. Extract the Company. Valid values: ${companiesList}. If not clear, try to infer or leave blank.
2. Extract the Category. Valid values depend on the company: ${categoriesDescription}. Map loosely if needed.
3. Extract the Subcategory (free text description of activity/item).
4. Extract the Amount (number).

If the input follows the pattern "Company, Category, Subcategory, Amount", prioritize that order.
`;

export const parseVoiceInput = async (text: string): Promise<ParsedExpense | null> => {
  if (!process.env.API_KEY) {
    console.warn("API Key missing");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: text,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            company: { type: Type.STRING, enum: Object.values(Company) },
            category: { type: Type.STRING },
            subcategory: { type: Type.STRING },
            amount: { type: Type.NUMBER }
          },
          required: ["amount"],
        }
      }
    });

    const resultText = response.text;
    if (!resultText) return null;
    
    return JSON.parse(resultText) as ParsedExpense;
  } catch (error) {
    console.error("Gemini Parse Error:", error);
    return null;
  }
};