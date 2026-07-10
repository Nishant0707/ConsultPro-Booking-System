import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";

const internalAuthMiddleware = (req, res, next) => {
  const serviceSecret = req.headers["x-internal-service-secret"];

  if (!env.INTERNAL_SERVICE_SECRET) {
    return next(new ApiError(500, "Internal service secret is not configured"));
  }

  if (!serviceSecret || serviceSecret !== env.INTERNAL_SERVICE_SECRET) {
    return next(new ApiError(401, "Unauthorized internal service request"));
  }

  req.internalService = true;

  return next();
};

export default internalAuthMiddleware;