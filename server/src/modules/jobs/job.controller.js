import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import {
  createJob,
  getAllJobs,
  getRecruiterJobs,
} from "./job.service.js";

export const createJobController = asyncHandler(async (req, res) => {
  const job = await createJob(req.body, req.user.id);

  res
    .status(201)
    .json(new ApiResponse(201, "Job created successfully", job));
});

export const getAllJobsController = asyncHandler(async (req, res) => {
  const jobs = await getAllJobs(req.query);

  res
    .status(200)
    .json(new ApiResponse(200, "Jobs fetched successfully", jobs));
});

export const getMyJobsController = asyncHandler(async (req, res) => {
  const jobs = await getRecruiterJobs(req.user.id);

  res
    .status(200)
    .json(new ApiResponse(200, "My jobs fetched", jobs));
});