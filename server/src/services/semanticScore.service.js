import { generateAIResponse } from "./ai.service.js";

export const getAISemanticScore = async ({
  jobTitle,
  jobDescription,
  jobSkills = [],
  resumeSummary,
  resumeSkills = [],
}) => {
  const prompt = `
You are an AI hiring evaluator.

Evaluate how well the candidate profile matches the given job.

Job Title:
${jobTitle}

Job Description:
${jobDescription}

Required Skills:
${jobSkills.join(", ")}

Candidate Summary:
${resumeSummary}

Candidate Skills:
${resumeSkills.join(", ")}

Return only in this exact JSON format:
{
  "semanticScore": number,
  "reason": "short explanation"
}

Rules:
- Score must be between 0 and 100
- Consider skill relevance, domain fit, and tool alignment
- Give short professional reason
`;

  const aiResult = await generateAIResponse(prompt);

  try {
    const jsonMatch = aiResult.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        semanticScore: 0,
        reason: "Could not parse AI semantic response",
      };
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      semanticScore: Number(parsed.semanticScore) || 0,
      reason: parsed.reason || "No reason provided",
    };
  } catch (error) {
    return {
      semanticScore: 0,
      reason: "AI semantic parsing failed",
    };
  }
};