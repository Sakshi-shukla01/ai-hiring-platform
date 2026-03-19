import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },

    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },

    status: {
      type: String,
      enum: [
        "applied",
        "shortlisted",
        "rejected",
        "interview_scheduled",
        "hired",
      ],
      default: "applied",
    },

    // 🔥 SCORING (used for ranking)
    matchScore: {
      type: Number,
      default: 0,
    },

    rankingBand: {
      type: String,
      enum: ["top", "review", "low"],
      default: "review",
    },

    // 🔥 TRACKING EVENTS (industry feature)
    appliedAt: {
      type: Date,
      default: Date.now,
    },

    shortlistedAt: {
      type: Date,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    interviewScheduledAt: {
      type: Date,
      default: null,
    },

    // 🔥 NOTES (recruiter feedback)
    recruiterNotes: {
      type: String,
      default: "",
    },

    // 🔥 ELIGIBILITY
    eligibilityStatus: {
      type: String,
      enum: ["eligible", "ineligible", "review_needed"],
      default: "review_needed",
    },
  },
  { timestamps: true }
);


// 🔥 PREVENT DUPLICATE APPLICATION
applicationSchema.index({ candidate: 1, job: 1 }, { unique: true });

// 🔥 INDEXES FOR DASHBOARD PERFORMANCE
applicationSchema.index({ job: 1, matchScore: -1 });
applicationSchema.index({ job: 1, status: 1 });
applicationSchema.index({ rankingBand: 1 });

const Application = mongoose.model("Application", applicationSchema);

export default Application;