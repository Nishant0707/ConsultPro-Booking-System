import mongoose from "mongoose";
import bookingRepository from "../repositories/booking.repository.js";
import ApiError from "../utils/ApiError.js";
import googleCalendarService from "./googleCalendar.service.js";

import logger from "../config/logger.js";

const ALLOWED_DURATIONS = [30, 60, 90];

const BOOKING_STATUS = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

const PAYMENT_STATUS = {
  PENDING: "PENDING",
  PAID: "PAID",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
};

const editableStatuses = [BOOKING_STATUS.PENDING, BOOKING_STATUS.CONFIRMED];

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const normalizeDate = (value) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, "Invalid meeting date");
  }

  return date;
};

const validateFutureDate = (meetingDate) => {
  const now = new Date();

  if (meetingDate <= now) {
    throw new ApiError(400, "Meeting date must be in the future");
  }
};

const validateDuration = (duration) => {
  if (!ALLOWED_DURATIONS.includes(Number(duration))) {
    throw new ApiError(400, "Duration must be 30, 60, or 90 minutes");
  }
};

const getDateRange = (meetingDate, duration) => {
  const start = new Date(meetingDate);
  const end = new Date(start.getTime() + Number(duration) * 60 * 1000);

  return { start, end };
};

const buildSearchFilter = (search) => {
  if (!search) return {};

  return {
    $or: [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
      { meetingAgenda: { $regex: search, $options: "i" } },
    ],
  };
};

const buildFilter = (query) => {
  const filter = {};

  if (query.bookingStatus) {
    filter.bookingStatus = query.bookingStatus;
  }

  if (query.paymentStatus) {
    filter.paymentStatus = query.paymentStatus;
  }

  if (query.email) {
    filter.email = query.email.toLowerCase();
  }

  if (query.date) {
    const start = new Date(query.date);
    const end = new Date(query.date);

    if (Number.isNaN(start.getTime())) {
      throw new ApiError(400, "Invalid date filter");
    }

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    filter.meetingDate = {
      $gte: start,
      $lte: end,
    };
  }

  return {
    ...filter,
    ...buildSearchFilter(query.search),
  };
};

const buildPagination = (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);

  return { page, limit };
};

const buildSort = (sortValue) => {
  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    meetingDateAsc: { meetingDate: 1 },
    meetingDateDesc: { meetingDate: -1 },
    nameAsc: { name: 1 },
    nameDesc: { name: -1 },
  };

  return sortMap[sortValue] || sortMap.newest;
};

const checkBookingConflict = async ({ meetingDate, duration, excludeBookingId = null }) => {
  const { start, end } = getDateRange(meetingDate, duration);

  const result = await bookingRepository.findAll({
    filter: {
      bookingStatus: {
        $in: [BOOKING_STATUS.PENDING, BOOKING_STATUS.CONFIRMED],
      },
      paymentStatus: {
        $ne: PAYMENT_STATUS.FAILED,
      },
      meetingDate: {
        $lt: end,
      },
    },
    page: 1,
    limit: 100,
    sort: { meetingDate: 1 },
  });

  const conflict = result.bookings.find((booking) => {
    if (excludeBookingId && String(booking._id) === String(excludeBookingId)) {
      return false;
    }

    const existingStart = new Date(booking.meetingDate);
    const existingEnd = new Date(
      existingStart.getTime() + Number(booking.duration) * 60 * 1000
    );

    return start < existingEnd && end > existingStart;
  });

  if (conflict) {
    throw new ApiError(
      409,
      "This time slot is already booked. Please choose another time."
    );
  }
};


const createCalendarIfReady = async (bookingId) => {
  const booking = await bookingRepository.findById(bookingId);

  if (!booking) {
    logger.warn(`Calendar skipped: booking ${bookingId} not found`);
    return null;
  }

  if (booking.calendarEventId) {
    logger.info(`Calendar skipped: event already exists for booking ${bookingId}`);
    return booking;
  }

  if (booking.paymentStatus !== PAYMENT_STATUS.PAID) {
    logger.info(
      `Calendar skipped: booking ${bookingId} payment status is ${booking.paymentStatus}`
    );
    return booking;
  }

  if (booking.bookingStatus !== BOOKING_STATUS.CONFIRMED) {
    logger.info(
      `Calendar skipped: booking ${bookingId} booking status is ${booking.bookingStatus}`
    );
    return booking;
  }

  logger.info(`Calendar creating for booking ${bookingId}`);

  const calendarEvent = await googleCalendarService.createMeeting(booking);

  const updatedBooking = await bookingRepository.updateCalendar(bookingId, {
    calendarEventId: calendarEvent.calendarEventId,
    meetingLink: calendarEvent.meetingLink,
  });

  logger.info(`Calendar created for booking ${bookingId}`);

  return updatedBooking;
};

class BookingService {
  async createBooking(payload, user) {
    const meetingDate = normalizeDate(payload.meetingDate);
    const duration = Number(payload.duration || 60);

    validateFutureDate(meetingDate);
    validateDuration(duration);

    await checkBookingConflict({
      meetingDate,
      duration,
    });

    const bookingPayload = {
      name: payload.name,
      email: payload.email.toLowerCase(),
      phone: payload.phone,
      meetingAgenda: payload.meetingAgenda,
      meetingDate,
      duration,
      notes: payload.notes || "",
      user: user?.id || user?._id || null,
      createdBy: user?.id || user?._id || null,
      updatedBy: user?.id || user?._id || null,
      bookingStatus: BOOKING_STATUS.PENDING,
      paymentStatus: PAYMENT_STATUS.PENDING,
    };

    return await bookingRepository.create(bookingPayload);
  }

  async getBookings(query) {
    const { page, limit } = buildPagination(query);
    const filter = buildFilter(query);
    const sort = buildSort(query.sort);

    return await bookingRepository.findAll({
      filter,
      page,
      limit,
      sort,
    });
  }

  async getBookingById(id) {
    if (!isValidObjectId(id)) {
      throw new ApiError(400, "Invalid booking ID");
    }

    const booking = await bookingRepository.findById(id);

    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    return booking;
  }

  async getMyBookings(userId) {
    if (!userId || !isValidObjectId(userId)) {
      throw new ApiError(401, "Invalid authenticated user");
    }

    return await bookingRepository.findByUser(userId);
  }

  async updateBooking(id, payload, user) {
    if (!isValidObjectId(id)) {
      throw new ApiError(400, "Invalid booking ID");
    }

    const existingBooking = await bookingRepository.findById(id);

    if (!existingBooking) {
      throw new ApiError(404, "Booking not found");
    }

    if (!editableStatuses.includes(existingBooking.bookingStatus)) {
      throw new ApiError(
        400,
        `Booking cannot be updated when status is ${existingBooking.bookingStatus}`
      );
    }

    const updatePayload = {
      updatedBy: user?.id || user?._id || null,
    };

    if (payload.name) updatePayload.name = payload.name;
    if (payload.email) updatePayload.email = payload.email.toLowerCase();
    if (payload.phone) updatePayload.phone = payload.phone;
    if (payload.meetingAgenda) updatePayload.meetingAgenda = payload.meetingAgenda;
    if (payload.notes !== undefined) updatePayload.notes = payload.notes;

    const nextMeetingDate = payload.meetingDate
      ? normalizeDate(payload.meetingDate)
      : new Date(existingBooking.meetingDate);

    const nextDuration = payload.duration
      ? Number(payload.duration)
      : Number(existingBooking.duration);

    if (payload.meetingDate || payload.duration) {
      validateFutureDate(nextMeetingDate);
      validateDuration(nextDuration);

      await checkBookingConflict({
        meetingDate: nextMeetingDate,
        duration: nextDuration,
        excludeBookingId: id,
      });

      updatePayload.meetingDate = nextMeetingDate;
      updatePayload.duration = nextDuration;
    }

    const updatedBooking = await bookingRepository.update(id, updatePayload);

    if (!updatedBooking) {
      throw new ApiError(404, "Booking not found");
    }

    return updatedBooking;
  }

  async deleteBooking(id, user) {
    if (!isValidObjectId(id)) {
      throw new ApiError(400, "Invalid booking ID");
    }

    const booking = await bookingRepository.findById(id);

    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    if (booking.bookingStatus === BOOKING_STATUS.COMPLETED) {
      throw new ApiError(400, "Completed bookings cannot be deleted");
    }

    const deletedBooking = await bookingRepository.softDelete(id, {
      updatedBy: user?.id || user?._id || null,
    });

    if (!deletedBooking) {
      throw new ApiError(404, "Booking not found");
    }

    return deletedBooking;
  }

  async updateBookingPayment(id, payload) {
  if (!isValidObjectId(id)) {
    throw new ApiError(400, "Invalid booking id");
  }

  const existingBooking = await bookingRepository.findById(id);

  if (!existingBooking) {
    throw new ApiError(404, "Booking not found");
  }

  const { paymentStatus, paymentIntentId, stripeSessionId } = payload;

  if (!Object.values(PAYMENT_STATUS).includes(paymentStatus)) {
    throw new ApiError(400, "Invalid payment status");
  }

  await bookingRepository.updatePayment(id, {
    paymentStatus,
    paymentIntentId: paymentIntentId || null,
    stripeSessionId: stripeSessionId || null,
  });

  if (paymentStatus === PAYMENT_STATUS.PAID) {
    const bookingAfterPayment = await bookingRepository.updateStatus(
      id,
      BOOKING_STATUS.CONFIRMED
    );

    const bookingWithCalendar = await createCalendarIfReady(id);

    return bookingWithCalendar || bookingAfterPayment;
  }

  return bookingRepository.findById(id);
}

  async updateBookingCalendar(id, payload) {
    if (!isValidObjectId(id)) {
      throw new ApiError(400, "Invalid booking ID");
    }

    const booking = await bookingRepository.findById(id);

    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    const updatedBooking = await bookingRepository.updateCalendar(id, {
      calendarEventId: payload.calendarEventId,
      meetingLink: payload.meetingLink,
    });

    if (!updatedBooking) {
      throw new ApiError(404, "Booking not found");
    }

    return updatedBooking;
  }

  async updateBookingStatus(id, status) {
  if (!isValidObjectId(id)) {
    throw new ApiError(400, "Invalid booking id");
  }

  if (!Object.values(BOOKING_STATUS).includes(status)) {
    throw new ApiError(400, "Invalid booking status");
  }

  const existingBooking = await bookingRepository.findById(id);

  if (!existingBooking) {
    throw new ApiError(404, "Booking not found");
  }

  await bookingRepository.updateStatus(id, status);

  if (status === BOOKING_STATUS.CONFIRMED) {
    const bookingWithCalendar = await createCalendarIfReady(id);

    if (bookingWithCalendar) {
      return bookingWithCalendar;
    }
  }

  return bookingRepository.findById(id);
}
}

export default new BookingService();