import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { google } from "googleapis";

import env from "../config/env.js";
import userRepository from "../repositories/user.repository.js";
import ApiError from "../utils/ApiError.js";

const ACCESS_TOKEN_EXPIRES_IN = "15m";
const REFRESH_TOKEN_EXPIRES_IN = "7d";

const getOAuthClient = () => {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.GOOGLE_CALLBACK_URL) {
    throw new ApiError(
      500,
      "Google OAuth environment variables are not configured"
    );
  }

  return new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_CALLBACK_URL
  );
};

const sanitizeUser = (user) => {
  if (!user) return null;

  const plainUser = typeof user.toObject === "function" ? user.toObject() : user;

  delete plainUser.refreshTokenHash;

  return plainUser;
};

class AuthService {
  getGoogleAuthUrl() {
    const oauth2Client = getOAuthClient();

    return oauth2Client.generateAuthUrl({
      access_type: "offline",
      prompt: "consent",
      scope: [
        "openid",
        "email",
        "profile",
        "https://www.googleapis.com/auth/calendar",
      ],
    });
  }

  async handleGoogleCallback(code) {
    if (!code) {
      throw new ApiError(400, "Google authorization code is required");
    }

    const oauth2Client = getOAuthClient();

    const { tokens } = await oauth2Client.getToken(code);

    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({
      auth: oauth2Client,
      version: "v2",
    });

    const { data } = await oauth2.userinfo.get();

    if (!data?.id || !data?.email) {
      throw new ApiError(400, "Unable to fetch Google profile");
    }

    const profile = {
      googleId: data.id,
      name: data.name || data.email.split("@")[0],
      email: data.email,
      avatar: data.picture || "",
    };

    const user = await userRepository.findOrCreateGoogleUser(profile);

    const generatedTokens = this.generateTokens(user);

    const refreshTokenHash = await bcrypt.hash(generatedTokens.refreshToken, 10);

    await userRepository.updateRefreshTokenHash(user._id, refreshTokenHash);

    return {
      user: sanitizeUser(user),
      tokens: generatedTokens,
      googleTokens: {
        accessToken: tokens.access_token || null,
        refreshToken: tokens.refresh_token || null,
      },
    };
  }

  generateTokens(user) {
    if (!env.JWT_SECRET) {
      throw new ApiError(500, "JWT_SECRET is not configured");
    }

    const payload = {
      id: String(user._id),
      email: user.email,
      role: user.role || "USER",
    };

    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    });

    const refreshToken = jwt.sign(
      {
        id: String(user._id),
        tokenType: "refresh",
      },
      env.JWT_SECRET,
      {
        expiresIn: REFRESH_TOKEN_EXPIRES_IN,
      }
    );

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshAccessToken(refreshToken) {
    if (!refreshToken) {
      throw new ApiError(401, "Refresh token is required");
    }

    let decoded;

    try {
      decoded = jwt.verify(refreshToken, env.JWT_SECRET);
    } catch {
      throw new ApiError(401, "Invalid or expired refresh token");
    }

    if (decoded.tokenType !== "refresh") {
      throw new ApiError(401, "Invalid token type");
    }

    const user = await userRepository.findByIdWithRefreshToken(decoded.id);

    if (!user) {
      throw new ApiError(401, "User not found or inactive");
    }

    if (!user.refreshTokenHash) {
      throw new ApiError(401, "Refresh token has been revoked");
    }

    const isMatch = await bcrypt.compare(refreshToken, user.refreshTokenHash);

    if (!isMatch) {
      throw new ApiError(401, "Invalid refresh token");
    }

    const accessToken = jwt.sign(
      {
        id: String(user._id),
        email: user.email,
        role: user.role,
      },
      env.JWT_SECRET,
      {
        expiresIn: ACCESS_TOKEN_EXPIRES_IN,
      }
    );

    return { accessToken };
  }

  async getCurrentUser(userId) {
    if (!userId) {
      throw new ApiError(401, "Authentication required");
    }

    const user = await userRepository.findById(userId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    return sanitizeUser(user);
  }

  async logout(userId) {
    if (!userId) {
      throw new ApiError(401, "Authentication required");
    }

    await userRepository.clearRefreshTokenHash(userId);

    return true;
  }
}

export default new AuthService();