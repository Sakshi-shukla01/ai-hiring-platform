import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import { registerUser, loginUser } from "./auth.service.js";

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);

  res
    .status(201)
    .json(new ApiResponse(201, "User registered successfully", user));
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken } = await loginUser(req.body);

  res.status(200).json(
    new ApiResponse(200, "Login successful", {
      user,
      accessToken,
    })
  );
});