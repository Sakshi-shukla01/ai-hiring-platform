import env from "../config/env.js";
import { generateWithGemini } from "./providers/gemini.provider.js";
import { generateWithGroq } from "./providers/groq.provider.js";

export const generateAIResponse = async (prompt) => {
  try {
    if (env.aiProvider === "groq") {
      return await generateWithGroq(prompt);
    }

    return await generateWithGemini(prompt);
  } catch (error) {
    console.error(
      "Primary AI provider failed:",
      error?.response?.data || error?.message || error
    );

    if (env.aiProvider === "gemini" && env.groqApiKey) {
      try {
        console.log("Falling back to Groq...");
        return await generateWithGroq(prompt);
      } catch (fallbackError) {
        console.error(
          "Groq fallback failed:",
          fallbackError?.response?.data || fallbackError?.message || fallbackError
        );
        throw new Error("Both Gemini and Groq failed");
      }
    }

    throw new Error("AI response generation failed");
  }
};