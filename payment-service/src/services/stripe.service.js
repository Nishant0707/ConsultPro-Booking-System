import Stripe from "stripe";
import axios from "axios";

import env from "../config/env.js";
import logger from "../config/logger.js";
import ApiError from "../utils/ApiError.js";

if (!env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY is missing");
}

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

const internalHeaders = () => {
  if (!env.INTERNAL_SERVICE_SECRET) {
    throw new ApiError(500, "INTERNAL_SERVICE_SECRET is not configured");
  }

  return {
    "x-internal-service-secret": env.INTERNAL_SERVICE_SECRET,
  };
};

class StripeService {
  async createCheckoutSession(payload) {
    const {
      bookingId,
      name,
      email,
      meetingAgenda,
      amount = 99900,
      currency = "inr",
    } = payload;

    if (!bookingId) {
      throw new ApiError(400, "Booking ID is required");
    }

    if (!email) {
      throw new ApiError(400, "Customer email is required");
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      payment_method_types: ["card"],

      line_items: [
        {
          quantity: 1,
          price_data: {
            currency,
            unit_amount: Number(amount),
            product_data: {
              name: "Consulting Service Booking",
              description:
                meetingAgenda ||
                `Consulting session booked by ${name || "client"}`,
            },
          },
        },
      ],

      metadata: {
        bookingId,
        customerName: name || "",
        customerEmail: email,
      },

      success_url: `${env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId}`,
      cancel_url: `${env.FRONTEND_URL}/payment/cancel?booking_id=${bookingId}`,
    });

    return {
      checkoutUrl: session.url,
      sessionId: session.id,
    };
  }

  async handleWebhook(req) {
    const signature = req.headers["stripe-signature"];

    if (!signature) {
      throw new ApiError(400, "Missing Stripe signature");
    }

    if (!env.STRIPE_WEBHOOK_SECRET) {
      throw new ApiError(500, "STRIPE_WEBHOOK_SECRET is not configured");
    }

    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        env.STRIPE_WEBHOOK_SECRET
      );
    } catch (error) {
      logger.error(`Stripe webhook signature verification failed: ${error.message}`);
      throw new ApiError(400, `Webhook Error: ${error.message}`);
    }

    logger.info(`Stripe webhook received: ${event.type}`);

    switch (event.type) {
      case "checkout.session.completed":
        await this.handleCheckoutCompleted(event.data.object);
        break;

      case "checkout.session.expired":
        await this.handleCheckoutExpired(event.data.object);
        break;

      default:
        logger.info(`Unhandled Stripe event type: ${event.type}`);
    }

    return true;
  }

  async handleCheckoutCompleted(session) {
    const bookingId = session.metadata?.bookingId;

    if (!bookingId) {
      logger.warn("Stripe session completed without bookingId metadata");
      return;
    }

    logger.info(`Payment completed for booking ${bookingId}`);

    await axios.patch(
      `${env.BOOKING_SERVICE_URL}/bookings/${bookingId}/payment`,
      {
        paymentStatus: "PAID",
        paymentIntentId: session.payment_intent,
        stripeSessionId: session.id,
      },
      {
        headers: internalHeaders(),
      }
    );

    await axios.patch(
      `${env.BOOKING_SERVICE_URL}/bookings/${bookingId}/status`,
      {
        status: "CONFIRMED",
      },
      {
        headers: internalHeaders(),
      }
    );

    logger.info(`Booking ${bookingId} marked as PAID and CONFIRMED`);
  }

  async handleCheckoutExpired(session) {
    const bookingId = session.metadata?.bookingId;

    if (!bookingId) {
      return;
    }

    logger.warn(`Stripe checkout expired for booking ${bookingId}`);

    await axios.patch(
      `${env.BOOKING_SERVICE_URL}/bookings/${bookingId}/payment`,
      {
        paymentStatus: "FAILED",
        paymentIntentId: session.payment_intent || null,
        stripeSessionId: session.id,
      },
      {
        headers: internalHeaders(),
      }
    );
  }
}

export default new StripeService();