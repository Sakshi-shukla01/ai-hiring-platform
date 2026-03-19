import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },

    originalName: {
      type: String,
      required: true,
    },

    filePath: {
      type: String,
      required: true,
    },

    fileUrl: {
      type: String,
      default: "",
    },

    parsedText: {
      type: String,
      default: "",
    },

    aiSummary: {
      type: String,
      default: "",
    },

    extractedSkills: {
      type: [String],
      default: [],
    },

    matchScore: {
      type: Number,
      default: 0,
    },

    matchedSkills: {
      type: [String],
      default: [],
    },

    missingSkills: {
      type: [String],
      default: [],
    },

    fuzzyMatchedSkills: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["uploaded", "parsed", "failed"],
      default: "uploaded",
    },

    deterministicScore: {
      type: Number,
      default: 0,
    },

    fuzzyScore: {
      type: Number,
      default: 0,
    },

    aiSemanticScore: {
      type: Number,
      default: 0,
    },

    semanticReason: {
      type: String,
      default: "",
    },

    finalResumeScore: {
      type: Number,
      default: 0,
    },

    experienceScore: {
      type: Number,
      default: 0,
    },

    educationScore: {
      type: Number,
      default: 0,
    },

    projectRelevanceScore: {
      type: Number,
      default: 0,
    },

    rankingBand: {
      type: String,
      enum: ["top", "review", "low"],
      default: "review",
    },

    eligibilityStatus: {
      type: String,
      enum: ["eligible", "ineligible", "review_needed"],
      default: "review_needed",
    },

    eligibilityReasons: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

resumeSchema.index({ candidate: 1, createdAt: -1 });
resumeSchema.index({ application: 1 });
resumeSchema.index({ finalResumeScore: -1 });
resumeSchema.index({ rankingBand: 1 });

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;