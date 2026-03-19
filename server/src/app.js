import express from "express";
import cors from "cors";
import helmet from "helmet";

import applicationRoutes from "./modules/applications/application.routes.js";
import resumeRoutes from "./modules/resumes/resume.routes.js";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import env from "./config/env.js";
import jobRoutes from "./modules/jobs/job.routes.js";
import errorMiddleware from "./middlewares/errorMiddleware.js";
import aiRoutes from "./modules/ai/ai.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);


app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AI Hiring Platform Backend Running",
  });
});
app.use("/uploads", express.static("uploads"));
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/jobs", jobRoutes);
app.use("/api/v1/applications", applicationRoutes)
app.use("/api/v1/resumes", resumeRoutes);

app.use(errorMiddleware);


export default app;