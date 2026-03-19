import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { uploadResumeForApplication, getMyResumes } from "./resume.service.js";

export const uploadResumeController = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new Error("Resume file is required");
  }

  const resume = await uploadResumeForApplication({
    candidateId: req.user.id,
    applicationId: req.params.applicationId,
    file: req.file,
  });

  res
    .status(201)
    .json(new ApiResponse(201, "Resume uploaded successfully", resume));
});

export const getMyResumesController = asyncHandler(async (req, res) => {
  const resumes = await getMyResumes(req.user.id);

  res
    .status(200)
    .json(new ApiResponse(200, "Resumes fetched successfully", resumes));
});