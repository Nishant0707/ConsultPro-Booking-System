export const NODE_ENV = {
  DEVELOPMENT: "development",
  PRODUCTION: "production",
  TEST: "test",
};

export const USER_ROLES = {
  USER: "USER",
  ADMIN: "ADMIN",
};

export const AUTH_PROVIDER = {
  GOOGLE: "GOOGLE",
};

export const BOOKING_STATUS = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

export const PAYMENT_STATUS = {
  PENDING: "PENDING",
  PAID: "PAID",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
};

export const BOOKING_DURATIONS = [30, 60, 90];

export const SORT_OPTIONS = {
  NEWEST: "newest",
  OLDEST: "oldest",
  MEETING_DATE_ASC: "meetingDateAsc",
  MEETING_DATE_DESC: "meetingDateDesc",
  NAME_ASC: "nameAsc",
  NAME_DESC: "nameDesc",
};

export const DEFAULT_PAGINATION = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100,
};

export const TOKEN_EXPIRY = {
  ACCESS_TOKEN: "15m",
  REFRESH_TOKEN: "7d",
};

export const COOKIE_OPTIONS = {
  REFRESH_TOKEN_NAME: "refreshToken",
  REFRESH_TOKEN_MAX_AGE: 7 * 24 * 60 * 60 * 1000,
};

export const GOOGLE_SCOPES = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/calendar",
];

export const SERVICE_NAMES = {
  BOOKING_SERVICE: "Booking Service",
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};