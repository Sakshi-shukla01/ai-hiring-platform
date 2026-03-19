import express from "express";
import authMiddleware from "../../middlewares/authMiddleware.js";
import roleMiddleware from "../../middlewares/roleMiddleware.js";
import {
  applyToJobController,
  getMyApplicationsController,
  getJobApplicationsController,
  updateApplicationStatusController,
  getJobAnalyticsController,
} from "./application.controller.js";

const router = express.Router();

// Candidate routes
router.post(
  "/:jobId",
  authMiddleware,
  roleMiddleware("candidate"),
  applyToJobController
);

router.get(
  "/me",
  authMiddleware,
  roleMiddleware("candidate"),
  getMyApplicationsController
);

// Recruiter/Admin routes
router.get(
  "/job/:jobId",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  getJobApplicationsController
);

router.patch(
  "/:applicationId/status",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  updateApplicationStatusController
);

router.get(
  "/job/:jobId/analytics",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  getJobAnalyticsController
);

export default router;