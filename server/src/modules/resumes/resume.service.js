import mongoose from "mongoose";
import Resume from "./resume.model.js";
import Application from "../applications/application.model.js";
import Job from "../jobs/job.model.js";
import { generateAIResponse } from "../../services/ai.service.js";
import extractPdfText from "../../utils/extractPdfText.js";
import {
  calculateDeterministicScore,
  calculateFuzzyScore,
  calculateFinalResumeScore,
} from "../../utils/resumeScoring.js";
import { getIO } from "../../sockets/index.js";
import { getAISemanticScore } from "../../services/semanticScore.service.js";

const parseSkillsFromAIResponse = (aiText) => {
  const skillsMatch = aiText.match(/Skills\s*:\s*(.*)/i);

  if (!skillsMatch || !skillsMatch[1]) {
    return [];
  }

  return skillsMatch[1]
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
};

const parseSummaryFromAIResponse = (aiText) => {
  const summaryMatch = aiText.match(/Summary\s*:\s*([\s\S]*?)Skills\s*:/i);

  if (summaryMatch && summaryMatch[1]) {
    return summaryMatch[1].trim();
  }

  return aiText;
};

export const uploadResumeForApplication = async ({
  candidateId,
  applicationId,
  file,
}) => {
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw new Error("Invalid application ID");
  }

  if (!file) {
    throw new Error("Resume file is required");
  }

  const application = await Application.findById(applicationId);

  if (!application) {
    throw new Error("Application not found");
  }

  if (String(application.candidate) !== String(candidateId)) {
    throw new Error("You are not allowed to upload resume for this application");
  }

  const job = await Job.findById(application.job);

  if (!job) {
    throw new Error("Job not found for this application");
  }

  let parsedText = "";

  if (
    file.mimetype === "application/pdf" ||
    file.originalname.toLowerCase().endsWith(".pdf")
  ) {
    parsedText = await extractPdfText(file.path);
  } else {
    parsedText = `Resume uploaded successfully. Filename: ${file.originalname}`;
  }

  if (!parsedText.trim()) {
    parsedText = `Resume uploaded successfully. Filename: ${file.originalname}`;
  }

  const prompt = `
You are a resume analysis assistant.

Analyze the following resume text and extract:
1. A short professional summary in 3-4 lines
2. A comma-separated list of technical skills only

Resume text:
${parsedText}

Return in this exact format:
Summary: ...
Skills: skill1, skill2, skill3
`;

  let aiSummary = "";
  let extractedSkills = [];
  let status = "parsed";

  try {
    const aiResult = await generateAIResponse(prompt);
    aiSummary = parseSummaryFromAIResponse(aiResult);
    extractedSkills = parseSkillsFromAIResponse(aiResult);
  } catch (error) {
    aiSummary = "AI parsing failed";
    extractedSkills = [];
    status = "failed";
  }

  const deterministicResult = calculateDeterministicScore(
    extractedSkills,
    job.skillsRequired
  );

  const fuzzyResult = calculateFuzzyScore(
    extractedSkills,
    job.skillsRequired
  );

  let semanticResult = {
    semanticScore: 0,
    reason: "AI semantic scoring not available",
  };

  try {
    semanticResult = await getAISemanticScore({
      jobTitle: job.title,
      jobDescription: job.description,
      jobSkills: job.skillsRequired,
      resumeSummary: aiSummary,
      resumeSkills: extractedSkills,
    });
  } catch (error) {
    semanticResult = {
      semanticScore: 0,
      reason: "AI semantic scoring failed",
    };
  }

  const finalResumeScore = calculateFinalResumeScore({
    deterministicScore: deterministicResult.score,
    fuzzyScore: fuzzyResult.score,
    aiSemanticScore: semanticResult.semanticScore,
  });

  const resume = await Resume.create({
    candidate: candidateId,
    application: applicationId,
    originalName: file.originalname,
    filePath: file.path,
    fileUrl: file.path,
    parsedText,
    aiSummary,
    extractedSkills,

    deterministicScore: deterministicResult.score,
    fuzzyScore: fuzzyResult.score,
    aiSemanticScore: semanticResult.semanticScore,
    semanticReason: semanticResult.reason,
    finalResumeScore,

    matchScore: finalResumeScore,
    matchedSkills: deterministicResult.matchedSkills,
    missingSkills: deterministicResult.missingSkills,
    fuzzyMatchedSkills: fuzzyResult.fuzzyMatchedSkills,

    status,
  });

  application.resume = resume._id;
  application.matchScore = finalResumeScore;
  application.eligibilityStatus = "eligible";

  if (finalResumeScore >= 75) {
    application.rankingBand = "top";
  } else if (finalResumeScore >= 50) {
    application.rankingBand = "review";
  } else {
    application.rankingBand = "low";
  }

  await application.save();

  const populatedApplication = await Application.findById(application._id)
    .populate("candidate", "name email role")
    .populate("job", "title recruiter")
    .populate("resume");

  const io = getIO();

  io.to(`candidate:${candidateId}`).emit("resume:parsed", {
    applicationId: application._id,
    resume,
  });

  io.to(`job:${String(application.job)}`).emit("application:scoreUpdated", {
    application: populatedApplication,
    score: finalResumeScore,
  });

  if (populatedApplication?.job?.recruiter) {
    io.to(`recruiter:${populatedApplication.job.recruiter}`).emit(
      "application:scoreUpdated",
      {
        application: populatedApplication,
        score: finalResumeScore,
      }
    );
  }

  return resume;
};

export const getMyResumes = async (candidateId) => {
  return await Resume.find({ candidate: candidateId })
    .populate({
      path: "application",
      populate: {
        path: "job",
      },
    })
    .sort({ createdAt: -1 });
};