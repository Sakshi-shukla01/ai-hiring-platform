import express from "express";
import authMiddleware from "../../middlewares/authMiddleware.js";
import roleMiddleware from "../../middlewares/roleMiddleware.js";
import uploadResume from "../../middlewares/uploadResumeMiddleware.js";
import {
  uploadResumeController,
  getMyResumesController,
} from "./resume.controller.js";

const router = express.Router();

router.post(
  "/upload/:applicationId",
  authMiddleware,
  roleMiddleware("candidate"),
  uploadResume.single("resume"),
  uploadResumeController
);

router.get(
  "/me",
  authMiddleware,
  roleMiddleware("candidate"),
  getMyResumesController
);

export default router;