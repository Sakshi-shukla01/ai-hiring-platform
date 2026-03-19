import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { generateAIResponse } from "../../services/ai.service.js";

export const testAI = asyncHandler(async (req, res) => {
  const { prompt } = req.body;

  const result = await generateAIResponse(prompt);

  res
    .status(200)
    .json(new ApiResponse(200, "AI response generated successfully", result));
});