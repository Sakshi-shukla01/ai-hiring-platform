import express from "express";
import {
  createJobController,
  getAllJobsController,
  getMyJobsController,
} from "./job.controller.js";

import authMiddleware from "../../middlewares/authMiddleware.js";
import roleMiddleware from "../../middlewares/roleMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, roleMiddleware("recruiter"), createJobController);
router.get("/", getAllJobsController);
router.get("/my", authMiddleware, roleMiddleware("recruiter"), getMyJobsController);

export default router;