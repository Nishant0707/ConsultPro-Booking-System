import { google } from "googleapis";
import crypto from "crypto";

import env from "../config/env.js";
import logger from "../config/logger.js";
import ApiError from "../utils/ApiError.js";

const DEFAULT_TIMEZONE = "Asia/Kolkata";

const getOAuthClient = () => {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    throw new ApiError(
      500,
      "Google Calendar client credentials are not configured"
    );
  }

  if (!env.GOOGLE_REFRESH_TOKEN) {
    throw new ApiError(
      500,
      "Google refresh token is missing. Calendar service cannot create events"
    );
  }

  const oauth2Client = new google.auth.OAuth2(
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
    env.GOOGLE_CALLBACK_URL
  );

  oauth2Client.setCredentials({
    refresh_token: env.GOOGLE_REFRESH_TOKEN,
  });

  return oauth2Client;
};

const getCalendarClient = () => {
  return google.calendar({
    version: "v3",
    auth: getOAuthClient(),
  });
};

const getCalendarId = () => {
  return env.GOOGLE_CALENDAR_ID || "primary";
};

const buildDateTime = (meetingDate, duration) => {
  const start = new Date(meetingDate);

  if (Number.isNaN(start.getTime())) {
    throw new ApiError(400, "Invalid meeting date for calendar event");
  }

  const meetingDuration = Number(duration || 60);
  const end = new Date(start.getTime() + meetingDuration * 60 * 1000);

  return {
    start,
    end,
  };
};

const buildDescription = (booking) => {
  return `
ConsultPro Consultation Booking

Client Name:
${booking.name}

Client Email:
${booking.email}

Client Phone:
${booking.phone}

Meeting Agenda:
${booking.meetingAgenda}

Additional Notes:
${booking.notes || "No additional notes provided."}

Booking ID:
${booking._id}

Payment Status:
${booking.paymentStatus || "PENDING"}

Booking Status:
${booking.bookingStatus || "PENDING"}
`.trim();
};

const extractMeetLink = (eventData) => {
  if (eventData?.hangoutLink) {
    return eventData.hangoutLink;
  }

  const entryPoints = eventData?.conferenceData?.entryPoints || [];

  const videoEntry = entryPoints.find((entry) => entry.entryPointType === "video");

  return videoEntry?.uri || null;
};

class GoogleCalendarService {
  async createMeeting(booking) {
    if (!booking) {
      throw new ApiError(400, "Booking is required to create calendar meeting");
    }

    if (!booking.email || !booking.name || !booking.meetingDate) {
      throw new ApiError(
        400,
        "Booking name, email and meeting date are required for calendar event"
      );
    }

    const calendar = getCalendarClient();
    const { start, end } = buildDateTime(booking.meetingDate, booking.duration);

    const eventPayload = {
      summary: `Consultation with ${booking.name}`,
      description: buildDescription(booking),

      start: {
        dateTime: start.toISOString(),
        timeZone: DEFAULT_TIMEZONE,
      },

      end: {
        dateTime: end.toISOString(),
        timeZone: DEFAULT_TIMEZONE,
      },

      attendees: [
        {
          email: booking.email,
          displayName: booking.name,
        },
      ],

      conferenceData: {
        createRequest: {
          requestId: crypto.randomUUID(),
          conferenceSolutionKey: {
            type: "hangoutsMeet",
          },
        },
      },

      reminders: {
        useDefault: false,
        overrides: [
          {
            method: "email",
            minutes: 24 * 60,
          },
          {
            method: "popup",
            minutes: 30,
          },
        ],
      },
    };

    logger.info(`Creating Google Calendar event for booking ${booking._id}`);

    const response = await calendar.events.insert({
      calendarId: getCalendarId(),
      requestBody: eventPayload,
      conferenceDataVersion: 1,
      sendUpdates: "all",
    });

    const eventData = response.data;
    const meetingLink = extractMeetLink(eventData);

    logger.info(`Google Calendar event created: ${eventData.id}`);

    return {
      eventId: eventData.id,
      calendarEventId: eventData.id,
      meetingLink,
      htmlLink: eventData.htmlLink || null,
    };
  }

  async updateMeeting(calendarEventId, booking) {
    if (!calendarEventId) {
      throw new ApiError(400, "Calendar event ID is required");
    }

    if (!booking) {
      throw new ApiError(400, "Booking data is required");
    }

    const calendar = getCalendarClient();
    const { start, end } = buildDateTime(booking.meetingDate, booking.duration);

    const eventPayload = {
      summary: `Consultation with ${booking.name}`,
      description: buildDescription(booking),

      start: {
        dateTime: start.toISOString(),
        timeZone: DEFAULT_TIMEZONE,
      },

      end: {
        dateTime: end.toISOString(),
        timeZone: DEFAULT_TIMEZONE,
      },

      attendees: [
        {
          email: booking.email,
          displayName: booking.name,
        },
      ],
    };

    logger.info(`Updating Google Calendar event ${calendarEventId}`);

    const response = await calendar.events.patch({
      calendarId: getCalendarId(),
      eventId: calendarEventId,
      requestBody: eventPayload,
      sendUpdates: "all",
    });

    const eventData = response.data;
    const meetingLink = extractMeetLink(eventData) || booking.meetingLink || null;

    logger.info(`Google Calendar event updated: ${eventData.id}`);

    return {
      eventId: eventData.id,
      calendarEventId: eventData.id,
      meetingLink,
      htmlLink: eventData.htmlLink || null,
    };
  }

  async cancelMeeting(calendarEventId) {
    if (!calendarEventId) {
      throw new ApiError(400, "Calendar event ID is required");
    }

    const calendar = getCalendarClient();

    logger.info(`Deleting Google Calendar event ${calendarEventId}`);

    await calendar.events.delete({
      calendarId: getCalendarId(),
      eventId: calendarEventId,
      sendUpdates: "all",
    });

    logger.info(`Google Calendar event deleted: ${calendarEventId}`);

    return true;
  }

  async getMeeting(calendarEventId) {
    if (!calendarEventId) {
      throw new ApiError(400, "Calendar event ID is required");
    }

    const calendar = getCalendarClient();

    const response = await calendar.events.get({
      calendarId: getCalendarId(),
      eventId: calendarEventId,
    });

    return response.data;
  }
}

export default new GoogleCalendarService();