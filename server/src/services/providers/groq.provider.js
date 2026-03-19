import axios from "axios";
import env from "../../config/env.js";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

export const generateWithGroq = async (prompt) => {
  const response = await axios.post(
    GROQ_URL,
    {
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.4,
    },
    {
      headers: {
        Authorization: `Bearer ${env.groqApiKey}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    }
  );

  return response.data?.choices?.[0]?.message?.content || "No response from Groq";
};