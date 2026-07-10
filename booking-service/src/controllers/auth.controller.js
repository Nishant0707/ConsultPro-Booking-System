import env from "../config/env.js";
import authService from "../services/auth.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
};

const getRequestQuery = (req) => req.validatedQuery || req.query;

export const getGoogleAuthUrl = asyncHandler(async (req, res) => {
  const authUrl = authService.getGoogleAuthUrl();

  return res
    .status(200)
    .json(new ApiResponse(200, "Google auth URL generated successfully", authUrl));
});

export const googleCallback = asyncHandler(async (req, res) => {
  const query = getRequestQuery(req);

  const result = await authService.handleGoogleCallback(query.code);

  res.cookie("refreshToken", result.tokens.refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  const redirectUrl = new URL("/auth/callback", env.FRONTEND_URL);

  redirectUrl.searchParams.set("accessToken", result.tokens.accessToken);
  redirectUrl.searchParams.set("name", result.user.name);
  redirectUrl.searchParams.set("email", result.user.email);

  return res.redirect(redirectUrl.toString());
});

export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  const result = await authService.refreshAccessToken(token);

  return res.status(200).json(
    new ApiResponse(200, "Access token refreshed successfully", {
      accessToken: result.accessToken,
    })
  );
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);

  return res
    .status(200)
    .json(new ApiResponse(200, "Current user fetched successfully", user));
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user.id);

  res.clearCookie("refreshToken", cookieOptions);

  return res
    .status(200)
    .json(new ApiResponse(200, "Logout successful"));
});