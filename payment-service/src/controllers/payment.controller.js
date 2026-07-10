import stripeService from "../services/stripe.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createCheckoutSession = asyncHandler(async (req, res) => {
  const result = await stripeService.createCheckoutSession(req.body);

  return res
    .status(201)
    .json(new ApiResponse(201, "Stripe checkout session created", result));
});

export const handleStripeWebhook = asyncHandler(async (req, res) => {
  await stripeService.handleWebhook(req);

  return res.status(200).json({
    received: true,
  });
});