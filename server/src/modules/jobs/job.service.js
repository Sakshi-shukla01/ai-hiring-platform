import Job from "./job.model.js";

export const createJob = async (data, userId) => {
  return await Job.create({
    ...data,
    recruiter: userId,
  });
};

export const getAllJobs = async (query) => {
  const { search, page = 1, limit = 10 } = query;

  let filter = {};

  if (search) {
    filter.title = { $regex: search, $options: "i" };
  }

  const jobs = await Job.find(filter)
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .sort({ createdAt: -1 });

  return jobs;
};

export const getRecruiterJobs = async (userId) => {
  return await Job.find({ recruiter: userId });
};