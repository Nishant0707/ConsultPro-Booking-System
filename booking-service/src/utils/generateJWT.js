import jwt from "jsonwebtoken";
import env from "../config/env.js";
import ApiError from "./ApiError.js";
import { TOKEN_EXPIRY } from "./constants.js";

export const generateAccessToken = (user) => {
  if (!env.JWT_SECRET) {
    throw new ApiError(500, "JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: String(user._id || user.id),
      email: user.email,
      role: user.role || "USER",
    },
    env.JWT_SECRET,
    {
      expiresIn: TOKEN_EXPIRY.ACCESS_TOKEN,
    }
  );
};

export const generateRefreshToken = (user) => {
  if (!env.JWT_SECRET) {
    throw new ApiError(500, "JWT_SECRET is not configured");
  }

  return jwt.sign(
    {
      id: String(user._id || user.id),
      tokenType: "refresh",
    },
    env.JWT_SECRET,
    {
      expiresIn: TOKEN_EXPIRY.REFRESH_TOKEN,
    }
  );
};

export const generateAuthTokens = (user) => {
  return {
    accessToken: generateAccessToken(user),
    refreshToken: generateRefreshToken(user),
  };
};

export const verifyToken = (token) => {
  if (!env.JWT_SECRET) {
    throw new ApiError(500, "JWT_SECRET is not configured");
  }

  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }
};