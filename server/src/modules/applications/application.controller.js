import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import {
  applyToJob,
  getMyApplications,
  getApplicationsForRecruiterJob,
  updateApplicationStatus,
  getRecruiterJobAnalytics,
} from "./application.service.js";

export const applyToJobController = asyncHandler(async (req, res) => {
  const application = await applyToJob(req.user.id, req.params.jobId);

  res
    .status(201)
    .json(new ApiResponse(201, "Applied to job successfully", application));
});

export const getMyApplicationsController = asyncHandler(async (req, res) => {
  const applications = await getMyApplications(req.user.id);

  res
    .status(200)
    .json(new ApiResponse(200, "Applications fetched successfully", applications));
});

export const getJobApplicationsController = asyncHandler(async (req, res) => {
  const result = await getApplicationsForRecruiterJob({
    jobId: req.params.jobId,
    page: req.query.page,
    limit: req.query.limit,
    rankingBand: req.query.rankingBand,
    status: req.query.status,
    sortBy: req.query.sortBy,
    order: req.query.order,
  });

  res
    .status(200)
    .json(new ApiResponse(200, "Job applications fetched successfully", result));
});

export const updateApplicationStatusController = asyncHandler(async (req, res) => {
  const application = await updateApplicationStatus({
    applicationId: req.params.applicationId,
    status: req.body.status,
    recruiterNotes: req.body.recruiterNotes,
  });

  res
    .status(200)
    .json(new ApiResponse(200, "Application status updated successfully", application));
});

export const getJobAnalyticsController = asyncHandler(async (req, res) => {
  const analytics = await getRecruiterJobAnalytics(req.params.jobId);

  res
    .status(200)
    .json(new ApiResponse(200, "Job analytics fetched successfully", analytics));
});