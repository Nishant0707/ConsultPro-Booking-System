import { Router } from "express";

import {
  createBooking,
  getBookings,
  getBookingById,
  getMyBookings,
  updateBooking,
  deleteBooking,
  updateBookingPayment,
  updateBookingCalendar,
  updateBookingStatus,
} from "../controllers/booking.controller.js";

import authMiddleware from "../middlewares/auth.middleware.js";
import internalAuthMiddleware from "../middlewares/internalAuth.middleware.js";
import validate from "../middlewares/validate.middleware.js";

import {
  createBookingSchema,
  updateBookingSchema,
  updatePaymentSchema,
  updateCalendarSchema,
  updateStatusSchema,
  bookingQuerySchema,
  mongoIdSchema,
} from "../validators/booking.validator.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  validate(createBookingSchema),
  createBooking
);

router.get(
  "/",
  authMiddleware,
  validate(bookingQuerySchema, "query"),
  getBookings
);

router.get(
  "/my",
  authMiddleware,
  getMyBookings
);

router.get(
  "/:id",
  authMiddleware,
  validate(mongoIdSchema, "params"),
  getBookingById
);

router.patch(
  "/:id",
  authMiddleware,
  validate(mongoIdSchema, "params"),
  validate(updateBookingSchema),
  updateBooking
);

router.delete(
  "/:id",
  authMiddleware,
  validate(mongoIdSchema, "params"),
  deleteBooking
);

/**
 * Internal service routes.
 * Used by Payment Service after Stripe webhook success.
 */
router.patch(
  "/:id/payment",
  internalAuthMiddleware,
  validate(mongoIdSchema, "params"),
  validate(updatePaymentSchema),
  updateBookingPayment
);

router.patch(
  "/:id/calendar",
  internalAuthMiddleware,
  validate(mongoIdSchema, "params"),
  validate(updateCalendarSchema),
  updateBookingCalendar
);

router.patch(
  "/:id/status",
  internalAuthMiddleware,
  validate(mongoIdSchema, "params"),
  validate(updateStatusSchema),
  updateBookingStatus
);

export default router;