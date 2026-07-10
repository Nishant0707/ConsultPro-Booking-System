import { Router } from "express";

import {
  getGoogleAuthUrl,
  googleCallback,
  refreshToken,
  getCurrentUser,
  logout,
} from "../controllers/auth.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  googleCallbackSchema,
  refreshTokenSchema,
} from "../validators/auth.validator.js";

const router = Router();

router.get("/google", getGoogleAuthUrl);

router.get(
  "/google/callback",
  validate(googleCallbackSchema, "query"),
  googleCallback
);

router.post(
  "/refresh",
  validate(refreshTokenSchema),
  refreshToken
);

router.get(
  "/me",
  authMiddleware,
  getCurrentUser
);

router.post(
  "/logout",
  authMiddleware,
  logout
);

export default router;