import { Server } from "socket.io";
import env from "../config/env.js";

let io;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("join:recruiter", ({ recruiterId }) => {
      if (recruiterId) {
        socket.join(`recruiter:${recruiterId}`);
      }
    });

    socket.on("join:job", ({ jobId }) => {
      if (jobId) {
        socket.join(`job:${jobId}`);
      }
    });

    socket.on("join:candidate", ({ candidateId }) => {
      if (candidateId) {
        socket.join(`candidate:${candidateId}`);
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO not initialized");
  }
  return io;
};