import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    skillsRequired: {
      type: [String],
      default: [],
    },

    experienceLevel: {
      type: String,
      enum: ["fresher", "junior", "mid", "senior"],
      default: "fresher",
    },

    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft",
    },

    // 🔥 INDUSTRY FIELDS

    jobType: {
      type: String,
      enum: ["internship", "full-time", "part-time", "contract"],
      default: "full-time",
    },

    location: {
      type: String,
      default: "Remote",
    },

    salaryRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
    },

    domain: {
      type: String,
      default: "",
      // examples: frontend, backend, data-analytics, ml, devops
    },

    // 🔥 SCORING WEIGHTS (VERY IMPORTANT)
    scoringWeights: {
      deterministic: { type: Number, default: 0.35 },
      fuzzy: { type: Number, default: 0.15 },
      semantic: { type: Number, default: 0.25 },
      experience: { type: Number, default: 0.10 },
      education: { type: Number, default: 0.05 },
      projects: { type: Number, default: 0.10 },
    },

    // 🔥 BASIC FILTERING REQUIREMENTS
    minimumCGPA: {
      type: Number,
      default: 0,
    },

    requiredDegree: {
      type: String,
      default: "",
    },

    // 🔥 ANALYTICS (used in dashboard)
    totalApplications: {
      type: Number,
      default: 0,
    },

    shortlistedCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);


// 🔥 INDEXES (important for performance)
jobSchema.index({ recruiter: 1, createdAt: -1 });
jobSchema.index({ status: 1 });
jobSchema.index({ domain: 1 });
jobSchema.index({ skillsRequired: 1 });

const Job = mongoose.model("Job", jobSchema);

export default Job;