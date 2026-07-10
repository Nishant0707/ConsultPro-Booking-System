import Joi from "joi";
import {
  BOOKING_DURATIONS,
  BOOKING_STATUS,
  PAYMENT_STATUS,
} from "../utils/constants.js";

const objectIdPattern = /^[0-9a-fA-F]{24}$/;

export const mongoIdSchema = Joi.object({
  id: Joi.string()
    .pattern(objectIdPattern)
    .required()
    .messages({
      "string.pattern.base": "Invalid ID format",
      "any.required": "ID is required",
    }),
});

export const createBookingSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .required()
    .messages({
      "string.empty": "Name is required",
      "string.min": "Name must be at least 3 characters",
      "string.max": "Name cannot exceed 100 characters",
      "any.required": "Name is required",
    }),

  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      "string.email": "Please provide a valid email address",
      "string.empty": "Email is required",
      "any.required": "Email is required",
    }),

  phone: Joi.string()
    .trim()
    .min(7)
    .max(20)
    .pattern(/^[0-9+\-\s()]+$/)
    .required()
    .messages({
      "string.empty": "Phone number is required",
      "string.pattern.base": "Phone number can contain only numbers, spaces, +, -, and brackets",
      "string.min": "Phone number must be at least 7 characters",
      "string.max": "Phone number cannot exceed 20 characters",
      "any.required": "Phone number is required",
    }),

  meetingAgenda: Joi.string()
    .trim()
    .min(10)
    .max(1000)
    .required()
    .messages({
      "string.empty": "Meeting agenda is required",
      "string.min": "Meeting agenda must be at least 10 characters",
      "string.max": "Meeting agenda cannot exceed 1000 characters",
      "any.required": "Meeting agenda is required",
    }),

  meetingDate: Joi.date()
    .iso()
    .greater("now")
    .required()
    .messages({
      "date.base": "Meeting date must be a valid date",
      "date.format": "Meeting date must be in ISO format",
      "date.greater": "Meeting date must be in the future",
      "any.required": "Meeting date is required",
    }),

  duration: Joi.number()
    .valid(...BOOKING_DURATIONS)
    .default(60)
    .messages({
      "any.only": "Duration must be 30, 60, or 90 minutes",
    }),

  notes: Joi.string()
    .trim()
    .max(1000)
    .allow("")
    .optional()
    .messages({
      "string.max": "Notes cannot exceed 1000 characters",
    }),
});

export const updateBookingSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(3)
    .max(100)
    .optional(),

  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .optional(),

  phone: Joi.string()
    .trim()
    .min(7)
    .max(20)
    .pattern(/^[0-9+\-\s()]+$/)
    .optional()
    .messages({
      "string.pattern.base": "Phone number can contain only numbers, spaces, +, -, and brackets",
    }),

  meetingAgenda: Joi.string()
    .trim()
    .min(10)
    .max(1000)
    .optional(),

  meetingDate: Joi.date()
    .iso()
    .greater("now")
    .optional()
    .messages({
      "date.greater": "Meeting date must be in the future",
    }),

  duration: Joi.number()
    .valid(...BOOKING_DURATIONS)
    .optional()
    .messages({
      "any.only": "Duration must be 30, 60, or 90 minutes",
    }),

  notes: Joi.string()
    .trim()
    .max(1000)
    .allow("")
    .optional(),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required to update booking",
  });

export const updatePaymentSchema = Joi.object({
  paymentStatus: Joi.string()
    .valid(...Object.values(PAYMENT_STATUS))
    .required()
    .messages({
      "any.only": "Invalid payment status",
      "any.required": "Payment status is required",
    }),

  paymentIntentId: Joi.string()
    .trim()
    .allow(null, "")
    .optional(),

  stripeSessionId: Joi.string()
    .trim()
    .allow(null, "")
    .optional(),
});

export const updateCalendarSchema = Joi.object({
  calendarEventId: Joi.string()
    .trim()
    .required()
    .messages({
      "string.empty": "Calendar event ID is required",
      "any.required": "Calendar event ID is required",
    }),

  meetingLink: Joi.string()
    .trim()
    .uri()
    .allow(null, "")
    .optional()
    .messages({
      "string.uri": "Meeting link must be a valid URL",
    }),
});

export const updateStatusSchema = Joi.object({
  status: Joi.string()
    .valid(...Object.values(BOOKING_STATUS))
    .required()
    .messages({
      "any.only": "Invalid booking status",
      "any.required": "Booking status is required",
    }),
});

export const bookingQuerySchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10),

  search: Joi.string()
    .trim()
    .allow("")
    .optional(),

  bookingStatus: Joi.string()
    .valid(...Object.values(BOOKING_STATUS))
    .optional(),

  paymentStatus: Joi.string()
    .valid(...Object.values(PAYMENT_STATUS))
    .optional(),

  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .optional(),

  date: Joi.date()
    .iso()
    .optional(),

  sort: Joi.string()
    .valid(
      "newest",
      "oldest",
      "meetingDateAsc",
      "meetingDateDesc",
      "nameAsc",
      "nameDesc"
    )
    .default("newest"),
});