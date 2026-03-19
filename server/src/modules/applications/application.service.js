import mongoose from "mongoose";
import Application from "./application.model.js";
import Job from "../jobs/job.model.js";

import { getIO } from "../../sockets/index.js";

export const applyToJob = async (candidateId, jobId) => {
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    throw new Error("Invalid job ID");
  }

  const job = await Job.findById(jobId);
  if (!job) {
    throw new Error("Job not found");
  }

  const existingApplication = await Application.findOne({
    candidate: candidateId,
    job: jobId,
  });

  if (existingApplication) {
    throw new Error("You have already applied to this job");
  }

  const application = await Application.create({
    candidate: candidateId,
    job: jobId,
  });

  const populatedApplication = await Application.findById(application._id)
    .populate("candidate", "name email role")
    .populate("job", "title recruiter");

  const io = getIO();

  io.to(`job:${jobId}`).emit("application:new", {
    application: populatedApplication,
  });

  if (populatedApplication?.job?.recruiter) {
    io.to(`recruiter:${populatedApplication.job.recruiter}`).emit("application:new", {
      application: populatedApplication,
    });
  }

  return populatedApplication;
};

export const getMyApplications = async (candidateId) => {
  return await Application.find({ candidate: candidateId })
    .populate("job")
    .populate("resume")
    .sort({ createdAt: -1 });
};

export const getApplicationsForRecruiterJob = async ({
  jobId,
  page = 1,
  limit = 10,
  rankingBand,
  status,
  sortBy = "matchScore",
  order = "desc",
}) => {
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    throw new Error("Invalid job ID");
  }

  const filter = { job: jobId };

  if (rankingBand) {
    filter.rankingBand = rankingBand;
  }

  if (status) {
    filter.status = status;
  }

  const sortOrder = order === "asc" ? 1 : -1;
  const skip = (Number(page) - 1) * Number(limit);

  const [applications, total] = await Promise.all([
    Application.find(filter)
      .populate("candidate", "name email role")
      .populate("resume")
      .sort({ [sortBy]: sortOrder, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Application.countDocuments(filter),
  ]);

  return {
    applications,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

export const updateApplicationStatus = async ({
  applicationId,
  status,
  recruiterNotes,
}) => {
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw new Error("Invalid application ID");
  }

  const application = await Application.findById(applicationId);

  if (!application) {
    throw new Error("Application not found");
  }

  application.status = status;

  if (typeof recruiterNotes === "string") {
    application.recruiterNotes = recruiterNotes;
  }

  if (status === "shortlisted") {
    application.shortlistedAt = new Date();
  }

  if (status === "rejected") {
    application.rejectedAt = new Date();
  }

  if (status === "interview_scheduled") {
    application.interviewScheduledAt = new Date();
  }

  await application.save();

  return application;
};

export const getRecruiterJobAnalytics = async (jobId) => {
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    throw new Error("Invalid job ID");
  }

  const applications = await Application.find({ job: jobId });

  const analytics = {
    totalApplications: applications.length,
    shortlistedCount: 0,
    rejectedCount: 0,
    interviewScheduledCount: 0,
    hiredCount: 0,
    topBandCount: 0,
    reviewBandCount: 0,
    lowBandCount: 0,
    averageMatchScore: 0,
  };

  let totalScore = 0;

  for (const app of applications) {
    totalScore += app.matchScore || 0;

    if (app.status === "shortlisted") analytics.shortlistedCount++;
    if (app.status === "rejected") analytics.rejectedCount++;
    if (app.status === "interview_scheduled") analytics.interviewScheduledCount++;
    if (app.status === "hired") analytics.hiredCount++;

    if (app.rankingBand === "top") analytics.topBandCount++;
    if (app.rankingBand === "review") analytics.reviewBandCount++;
    if (app.rankingBand === "low") analytics.lowBandCount++;
  }

  analytics.averageMatchScore =
    applications.length > 0
      ? Math.round(totalScore / applications.length)
      : 0;

  return analytics;
};