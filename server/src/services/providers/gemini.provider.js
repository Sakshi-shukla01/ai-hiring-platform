import { GoogleGenAI } from "@google/genai";
import env from "../../config/env.js";

const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

export const generateWithGemini = async (prompt) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response?.text || "No response from Gemini";
  } catch (error) {
    console.error("Gemini Error:", error?.message || error);
    throw new Error("Gemini failed");
  }
};