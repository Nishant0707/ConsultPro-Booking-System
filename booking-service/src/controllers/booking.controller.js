import bookingService from "../services/booking.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

const getRequestParams = (req) => req.validatedParams || req.params;
const getRequestQuery = (req) => req.validatedQuery || req.query;

export const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.body, req.user);

  return res
    .status(201)
    .json(new ApiResponse(201, "Booking created successfully", booking));
});

export const getBookings = asyncHandler(async (req, res) => {
  const query = getRequestQuery(req);

  const result = await bookingService.getBookings(query);

  return res
    .status(200)
    .json(new ApiResponse(200, "Bookings fetched successfully", result));
});

export const getBookingById = asyncHandler(async (req, res) => {
  const params = getRequestParams(req);

  const booking = await bookingService.getBookingById(params.id);

  return res
    .status(200)
    .json(new ApiResponse(200, "Booking fetched successfully", booking));
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getMyBookings(req.user.id);

  return res
    .status(200)
    .json(new ApiResponse(200, "My bookings fetched successfully", bookings));
});

export const updateBooking = asyncHandler(async (req, res) => {
  const params = getRequestParams(req);

  const booking = await bookingService.updateBooking(
    params.id,
    req.body,
    req.user
  );

  return res
    .status(200)
    .json(new ApiResponse(200, "Booking updated successfully", booking));
});

export const deleteBooking = asyncHandler(async (req, res) => {
  const params = getRequestParams(req);

  await bookingService.deleteBooking(params.id, req.user);

  return res
    .status(200)
    .json(new ApiResponse(200, "Booking deleted successfully"));
});

export const updateBookingPayment = asyncHandler(async (req, res) => {
  const params = getRequestParams(req);

  const booking = await bookingService.updateBookingPayment(
    params.id,
    req.body
  );

  return res
    .status(200)
    .json(new ApiResponse(200, "Booking payment updated successfully", booking));
});

export const updateBookingCalendar = asyncHandler(async (req, res) => {
  const params = getRequestParams(req);

  const booking = await bookingService.updateBookingCalendar(
    params.id,
    req.body
  );

  return res
    .status(200)
    .json(new ApiResponse(200, "Booking calendar updated successfully", booking));
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const params = getRequestParams(req);

  const booking = await bookingService.updateBookingStatus(
    params.id,
    req.body.status
  );

  return res
    .status(200)
    .json(new ApiResponse(200, "Booking status updated successfully", booking));
});