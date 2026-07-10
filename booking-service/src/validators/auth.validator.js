import Joi from "joi";

export const googleCallbackSchema = Joi.object({
  code: Joi.string()
    .trim()
    .required()
    .messages({
      "string.empty": "Google authorization code is required",
      "any.required": "Google authorization code is required",
    }),

  scope: Joi.string()
    .trim()
    .optional(),

  authuser: Joi.string()
    .trim()
    .optional(),

  prompt: Joi.string()
    .trim()
    .optional(),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string()
    .trim()
    .optional()
    .messages({
      "string.empty": "Refresh token cannot be empty",
    }),
});