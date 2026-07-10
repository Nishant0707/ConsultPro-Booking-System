import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const healthCheck = asyncHandler(async (req, res) => {
  return res.status(200).json(
    new ApiResponse(200, "Payment service is healthy", {
      service: "Payment Service",
      status: "UP",
      uptime: `${Math.floor(process.uptime())} seconds`,
      timestamp: new Date().toISOString(),
    })
  );
});