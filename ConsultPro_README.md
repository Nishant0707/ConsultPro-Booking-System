# ConsultPro Booking System

A production-style microservice-based consulting booking platform built for handling the complete booking lifecycle:

**User Login → Booking Form → Stripe Payment → Google Calendar Event → Confirmation Email**

The project is designed as a clean, modular, and scalable system using separate services for booking, payment, and notifications. It follows a microservice architecture where every service has a single responsibility and communicates with other services using HTTP APIs and secure internal service authentication.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Core Features](#core-features)
3. [Architecture](#architecture)
4. [Tech Stack](#tech-stack)
5. [Project Structure](#project-structure)
6. [Service Responsibilities](#service-responsibilities)
7. [Application Flow](#application-flow)
8. [Environment Variables](#environment-variables)
9. [Local Setup Instructions](#local-setup-instructions)
10. [Google OAuth and Calendar Setup](#google-oauth-and-calendar-setup)
11. [Stripe Payment Setup](#stripe-payment-setup)
12. [API Documentation](#api-documentation)
13. [Frontend Pages](#frontend-pages)
14. [Database Models](#database-models)
15. [Security Design](#security-design)
16. [Testing the Full Flow](#testing-the-full-flow)
17. [Known Notes and Assumptions](#known-notes-and-assumptions)
18. [Future Improvements](#future-improvements)

---

## Project Overview

ConsultPro Booking System is a full-stack application for users to book paid consultation sessions. A user signs in using Google OAuth, creates a consultation booking, completes payment using Stripe Checkout, and then receives a confirmed booking record with calendar meeting information.

The project is intentionally split into multiple services to demonstrate microservice design:

- **Frontend** handles the user interface.
- **Booking Service** manages users, authentication, booking data, and Google Calendar integration.
- **Payment Service** manages Stripe checkout sessions and Stripe webhooks.
- **Notification Service** is planned for confirmation emails.

The system is built with a clean folder structure, reusable service/repository layers, validation, middleware, and environment-based configuration.

---

## Core Features

### User Authentication

- Google OAuth login.
- JWT access token generation.
- Refresh token cookie support.
- Authenticated booking creation and dashboard access.

### Booking Management

- Create consultation booking.
- Required fields:
  - Name
  - Email
  - Phone
  - Meeting Agenda
  - Meeting Date
  - Duration
- View all bookings in a dashboard.
- View full booking details in a popup/modal.
- Soft-delete bookings.
- Search and filter bookings.
- Responsive card-based manager dashboard.

### Payment Integration

- Stripe Checkout session creation.
- Stripe hosted payment page.
- Stripe webhook listener for successful/expired checkout events.
- Payment status update after successful payment.
- Booking auto-confirmation after payment.

### Google Calendar Integration

- Google Calendar event creation after successful payment.
- Google Meet link generation.
- Calendar invite sent to the customer email.
- Calendar event ID and meeting link stored in the booking record.

### Frontend UI

- React + Chakra UI modern light theme.
- Responsive booking form.
- Phone input with fixed `+91` prefix and 10-digit validation.
- Card-based dashboard instead of heavy table view.
- Booking details popup with payment, calendar, and customer details.

---

## Architecture

```text
Frontend React App
        |
        | REST API
        v
Booking Service  <------------------  Payment Service
        |                                  |
        |                                  | Stripe Webhook
        v                                  v
MongoDB                            Stripe Checkout
        |
        v
Google Calendar API
        |
        v
Google Meet Link + Calendar Invite
```

### Main Flow

```text
User logs in with Google
        ↓
User creates booking
        ↓
Booking is saved as PENDING
        ↓
Frontend calls Payment Service
        ↓
Stripe Checkout opens
        ↓
User completes payment
        ↓
Stripe webhook calls Payment Service
        ↓
Payment Service updates Booking Service
        ↓
Booking becomes PAID and CONFIRMED
        ↓
Booking Service creates Google Calendar event
        ↓
Dashboard shows calendar event ID and meeting link
```

---

## Tech Stack

### Frontend

- React
- Vite
- Chakra UI
- React Router DOM
- TanStack React Query
- React Hook Form
- Zod validation
- Axios
- React Hot Toast
- React Icons

### Booking Service

- Node.js
- Express.js
- MongoDB
- Mongoose
- Google OAuth
- Google Calendar API
- JWT authentication
- Joi validation
- Winston logger

### Payment Service

- Node.js
- Express.js
- Stripe SDK
- Stripe Checkout
- Stripe Webhooks
- Axios
- Winston logger

### External Services

- MongoDB Atlas or Local MongoDB
- Google Cloud Console
- Google OAuth Client
- Google Calendar API
- Stripe Sandbox
- Stripe CLI

---

## Project Structure

```text
ConsultPro-Booking-System
├── frontend
├── booking-service
├── payment-service
└── notification-service
```

---

## Service Responsibilities

## 1. Frontend

The frontend provides the complete user interface for login, booking, payment redirection, and booking management.

### Important frontend folders

```text
frontend/src
├── components
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   └── BookingForm.jsx
├── pages
│   ├── Home.jsx
│   ├── BookingPage.jsx
│   ├── Dashboard.jsx
│   ├── AuthCallback.jsx
│   ├── PaymentSuccess.jsx
│   ├── PaymentCancel.jsx
│   └── NotFound.jsx
├── lib
│   └── api.js
├── App.jsx
├── main.jsx
└── index.css
```

### Frontend responsibilities

- Display landing page.
- Start Google login flow.
- Store access token after OAuth callback.
- Create bookings.
- Redirect user to Stripe Checkout.
- Show success/cancel payment pages.
- Show bookings in card-based dashboard.
- Open booking details in popup.
- Delete booking records.

---

## 2. Booking Service

The Booking Service is the main business service. It handles users, authentication, bookings, and Google Calendar events.

### Booking service structure

```text
booking-service/src
├── config
│   ├── database.js
│   ├── env.js
│   └── logger.js
├── controllers
│   ├── auth.controller.js
│   ├── booking.controller.js
│   └── health.controller.js
├── middlewares
│   ├── auth.middleware.js
│   ├── internalAuth.middleware.js
│   ├── error.middleware.js
│   ├── notFound.middleware.js
│   ├── requestLogger.middleware.js
│   └── validate.middleware.js
├── models
│   ├── Booking.js
│   └── User.js
├── repositories
│   ├── booking.repository.js
│   └── user.repository.js
├── routes
│   ├── auth.routes.js
│   ├── booking.routes.js
│   ├── health.routes.js
│   └── index.js
├── services
│   ├── auth.service.js
│   ├── booking.service.js
│   └── googleCalendar.service.js
├── utils
│   ├── ApiError.js
│   ├── ApiResponse.js
│   ├── asyncHandler.js
│   └── generateJWT.js
├── validators
│   ├── auth.validator.js
│   └── booking.validator.js
├── app.js
└── server.js
```

### Booking service responsibilities

- Connect to MongoDB.
- Handle Google OAuth login.
- Generate access and refresh tokens.
- Create bookings.
- Validate booking data.
- Update payment status.
- Update booking status.
- Create Google Calendar event after payment confirmation.
- Store meeting link and calendar event ID.

---

## 3. Payment Service

The Payment Service owns Stripe payment logic.

### Payment service structure

```text
payment-service/src
├── config
│   ├── env.js
│   └── logger.js
├── controllers
│   ├── health.controller.js
│   └── payment.controller.js
├── middlewares
│   ├── error.middleware.js
│   └── notFound.middleware.js
├── routes
│   ├── health.routes.js
│   ├── payment.routes.js
│   └── index.js
├── services
│   └── stripe.service.js
├── utils
│   ├── ApiError.js
│   ├── ApiResponse.js
│   └── asyncHandler.js
├── app.js
└── server.js
```

### Payment service responsibilities

- Create Stripe Checkout session.
- Redirect user to Stripe hosted checkout page.
- Receive Stripe webhook events.
- Verify Stripe webhook signature using raw request body.
- Handle `checkout.session.completed`.
- Handle `checkout.session.expired`.
- Update Booking Service using internal service secret.

---

## 4. Notification Service

The Notification Service is planned for email confirmation.

Expected responsibilities:

- Send booking confirmation email.
- Send payment confirmation email.
- Send meeting reminder email.
- Use Gmail OAuth or SMTP provider.

Expected endpoint:

```text
POST /api/v1/notifications/email/booking-confirmation
```

---

## Application Flow

## 1. Google Login Flow

```text
Frontend calls Booking Service: GET /api/v1/auth/google
        ↓
Booking Service returns Google OAuth URL
        ↓
Browser redirects to Google Login
        ↓
Google redirects to Booking Service callback
        ↓
Booking Service creates/updates user
        ↓
Booking Service redirects to frontend /auth/callback
        ↓
Frontend stores access token in localStorage
        ↓
User can create bookings
```

---

## 2. Booking Creation Flow

```text
User fills booking form
        ↓
Frontend validates form using Zod
        ↓
Frontend sends POST /api/v1/bookings
        ↓
Booking Service validates request
        ↓
Booking stored in MongoDB
        ↓
Booking status = PENDING
        ↓
Payment status = PENDING
```

---

## 3. Payment Flow

```text
Frontend receives booking ID
        ↓
Frontend calls Payment Service
        ↓
Payment Service creates Stripe Checkout session
        ↓
Frontend redirects to Stripe Checkout URL
        ↓
User pays using test card
        ↓
Stripe redirects user to frontend success page
        ↓
Stripe sends webhook to Payment Service
```

---

## 4. Webhook Flow

```text
Stripe sends checkout.session.completed
        ↓
Payment Service verifies webhook signature
        ↓
Payment Service extracts bookingId from metadata
        ↓
Payment Service calls Booking Service internal payment route
        ↓
Booking paymentStatus becomes PAID
        ↓
Booking status becomes CONFIRMED
        ↓
Booking Service creates Google Calendar event
        ↓
Meeting link and event ID saved in MongoDB
```

---

## Environment Variables

## Frontend `.env`

```env
VITE_BOOKING_API_URL=http://localhost:5000/api/v1
VITE_PAYMENT_API_URL=http://localhost:5001/api/v1
```

---

## Booking Service `.env`

```env
NODE_ENV=development
PORT=5000

MONGO_URI=mongodb://127.0.0.1:27017/consultpro

JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/v1/auth/google/callback
GOOGLE_REFRESH_TOKEN=your_google_refresh_token
GOOGLE_CALENDAR_ID=primary

INTERNAL_SERVICE_SECRET=consultpro_internal_service_secret_123
```

---

## Payment Service `.env`

```env
NODE_ENV=development
PORT=5001

STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

FRONTEND_URL=http://localhost:5173
BOOKING_SERVICE_URL=http://localhost:5000/api/v1

INTERNAL_SERVICE_SECRET=consultpro_internal_service_secret_123
```

---

## Local Setup Instructions

## 1. Clone or open project

```bash
cd D:\Codes\ConsultPro-Booking-System
```

---

## 2. Install frontend dependencies

```bash
cd frontend
npm install
```

Run frontend:

```bash
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

---

## 3. Install booking service dependencies

```bash
cd ../booking-service
npm install
```

Run booking service:

```bash
npm run dev
```

Booking Service runs on:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/v1/health
```

---

## 4. Install payment service dependencies

```bash
cd ../payment-service
npm install
```

Run payment service:

```bash
npm run dev
```

Payment Service runs on:

```text
http://localhost:5001
```

Health check:

```text
http://localhost:5001/api/v1/health
```

---

## 5. Run MongoDB

Using local MongoDB:

```bash
mongod
```

Or using Docker:

```bash
docker run -d --name consultpro-mongo -p 27017:27017 mongo:7
```

Use this URI:

```env
MONGO_URI=mongodb://127.0.0.1:27017/consultpro
```

---

## Google OAuth and Calendar Setup

## 1. Create Google Cloud project

Create a Google Cloud project named something like:

```text
ConsultPro Booking System
```

---

## 2. Enable APIs

Enable:

```text
Google Calendar API
```

---

## 3. Configure OAuth consent screen

- User type: External
- Publishing status: Testing
- Add your Gmail account as test user
- Add scopes:
  - `openid`
  - `email`
  - `profile`
  - `https://www.googleapis.com/auth/calendar`

---

## 4. Create OAuth client

Application type:

```text
Web application
```

Authorized JavaScript origin:

```text
http://localhost:5173
```

Authorized redirect URI:

```text
http://localhost:5000/api/v1/auth/google/callback
```

For OAuth Playground refresh token generation, also add:

```text
https://developers.google.com/oauthplayground
```

---

## 5. Generate Google Refresh Token

Use Google OAuth Playground:

1. Open OAuth Playground.
2. Enable custom OAuth credentials.
3. Add your client ID and client secret.
4. Select Google Calendar scope.
5. Authorize API.
6. Exchange authorization code for tokens.
7. Copy refresh token.
8. Put it in booking-service `.env`:

```env
GOOGLE_REFRESH_TOKEN=your_refresh_token
```

---

## Stripe Payment Setup

## 1. Use Stripe Sandbox

Open Stripe dashboard and switch to sandbox/test mode.

---

## 2. Get Stripe secret key

From Stripe Dashboard:

```text
Developers → API Keys → Secret Key
```

Add it to payment-service `.env`:

```env
STRIPE_SECRET_KEY=sk_test_xxxxx
```

---

## 3. Install Stripe CLI

On Windows, if `stripe` is not globally available, use the downloaded exe directly:

```powershell
C:\Users\ngaut\Downloads\stripe.exe login
```

---

## 4. Start webhook listener

```powershell
C:\Users\ngaut\Downloads\stripe.exe listen --forward-to localhost:5001/api/v1/payments/webhook
```

Copy the webhook secret printed in terminal:

```text
whsec_xxxxx
```

Add it to payment-service `.env`:

```env
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
```

Restart payment service after adding this value.

---

## 5. Stripe test card

Use this test card:

```text
Card Number: 4242 4242 4242 4242
Expiry: Any future date, for example 12/34
CVC: Any 3 digits, for example 123
ZIP: Any value, for example 110001
```

---

## API Documentation

# Booking Service APIs

Base URL:

```text
http://localhost:5000/api/v1
```

---

## Health

### GET `/health`

Checks whether Booking Service is running.

---

## Auth

### GET `/auth/google`

Returns Google OAuth URL.

### GET `/auth/google/callback`

Google OAuth callback route.

### POST `/auth/refresh`

Refreshes access token.

### GET `/auth/me`

Returns logged-in user.

Requires:

```text
Authorization: Bearer <accessToken>
```

### POST `/auth/logout`

Logs out user.

---

## Bookings

### POST `/bookings`

Creates a new booking.

Requires user JWT.

Request body:

```json
{
  "name": "Nishant Gautam",
  "email": "nishant@example.com",
  "phone": "+919999999999",
  "meetingAgenda": "Need consultation for project planning",
  "meetingDate": "2026-07-15T12:30:00.000Z",
  "duration": 60,
  "notes": "Please review the project idea before meeting"
}
```

---

### GET `/bookings`

Gets bookings with pagination and filters.

Query parameters:

```text
page
limit
search
bookingStatus
paymentStatus
email
date
sort
```

---

### GET `/bookings/my`

Gets bookings of the current logged-in user.

---

### GET `/bookings/:id`

Gets one booking by ID.

---

### PATCH `/bookings/:id`

Updates booking details.

---

### DELETE `/bookings/:id`

Soft-deletes booking.

---

### PATCH `/bookings/:id/payment`

Internal service route used by Payment Service.

Requires header:

```text
x-internal-service-secret: consultpro_internal_service_secret_123
```

Request body:

```json
{
  "paymentStatus": "PAID",
  "paymentIntentId": "pi_xxxxx",
  "stripeSessionId": "cs_test_xxxxx"
}
```

---

### PATCH `/bookings/:id/status`

Internal service route used to update booking status.

Requires header:

```text
x-internal-service-secret: consultpro_internal_service_secret_123
```

Request body:

```json
{
  "status": "CONFIRMED"
}
```

---

### PATCH `/bookings/:id/calendar`

Internal route for calendar information update.

Request body:

```json
{
  "calendarEventId": "google_calendar_event_id",
  "meetingLink": "https://meet.google.com/xxx-xxxx-xxx"
}
```

---

# Payment Service APIs

Base URL:

```text
http://localhost:5001/api/v1
```

---

## Health

### GET `/health`

Checks whether Payment Service is running.

---

## Payments

### POST `/payments/create-checkout-session`

Creates Stripe Checkout session.

Request body:

```json
{
  "bookingId": "mongo_booking_id",
  "name": "Nishant Gautam",
  "email": "nishant@example.com",
  "meetingAgenda": "Need consultation",
  "amount": 99900,
  "currency": "inr"
}
```

Response:

```json
{
  "success": true,
  "statusCode": 201,
  "message": "Stripe checkout session created",
  "data": {
    "checkoutUrl": "https://checkout.stripe.com/...",
    "sessionId": "cs_test_xxxxx"
  }
}
```

---

### POST `/payments/webhook`

Stripe webhook endpoint.

This endpoint requires raw body parsing and Stripe signature verification.

Events handled:

```text
checkout.session.completed
checkout.session.expired
```

---

## Frontend Pages

### Home Page

Route:

```text
/
```

Purpose:

- Landing page.
- Shows product information.
- Gives login and booking CTA.

---

### Booking Page

Route:

```text
/book
```

Purpose:

- Booking form.
- Validates name, email, phone, meeting date, duration, and agenda.
- Phone input automatically adds `+91` prefix.
- Allows only 10 numeric digits.
- Creates booking.
- Redirects to Stripe Checkout.

---

### Dashboard Page

Route:

```text
/dashboard
```

Purpose:

- Shows manager view.
- Uses responsive booking cards.
- Search bookings.
- Filter by booking status.
- Filter by payment status.
- View complete booking details in popup.
- Delete bookings.

---

### Auth Callback Page

Route:

```text
/auth/callback
```

Purpose:

- Receives access token from Booking Service after Google login.
- Stores token in localStorage.
- Redirects user to dashboard.

---

### Payment Success Page

Route:

```text
/payment/success
```

Purpose:

- Shows successful payment message.
- User can go back to dashboard.

---

### Payment Cancel Page

Route:

```text
/payment/cancel
```

Purpose:

- Shows cancelled payment message.
- User can retry booking/payment.

---

## Database Models

## User Model

Fields:

```text
googleId
name
email
avatar
role
provider
isActive
lastLoginAt
refreshTokenHash
createdAt
updatedAt
```

Purpose:

- Stores Google-authenticated users.
- Supports role-based access.
- Stores refresh token hash.

---

## Booking Model

Fields:

```text
user
name
email
phone
meetingAgenda
meetingDate
duration
bookingStatus
paymentStatus
paymentIntentId
stripeSessionId
calendarEventId
meetingLink
notes
createdBy
updatedBy
isDeleted
deletedAt
createdAt
updatedAt
```

Booking statuses:

```text
PENDING
CONFIRMED
COMPLETED
CANCELLED
```

Payment statuses:

```text
PENDING
PAID
FAILED
REFUNDED
```

---

## Security Design

### User Authentication

User-facing routes use JWT Bearer token authentication.

Example:

```text
Authorization: Bearer <accessToken>
```

Used for:

- Creating bookings.
- Viewing bookings.
- Deleting bookings.
- Viewing current user.

---

### Internal Service Authentication

Microservice-to-microservice routes use a shared internal service secret.

Header:

```text
x-internal-service-secret: consultpro_internal_service_secret_123
```

Used for:

- Payment Service updating booking payment status.
- Payment Service confirming booking status.
- Internal calendar updates.

---

### Stripe Webhook Security

Stripe webhook is verified using:

```text
STRIPE_WEBHOOK_SECRET
```

The webhook route uses raw request body:

```js
express.raw({ type: "application/json" })
```

This is required because Stripe signature verification fails if JSON body parser modifies the request body.

---

### Google OAuth Security

Google OAuth credentials are stored in `.env` and should never be committed to GitHub.

Sensitive values:

```text
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_REFRESH_TOKEN
JWT_SECRET
STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET
INTERNAL_SERVICE_SECRET
```

---

## Testing the Full Flow

Run all services:

### Terminal 1: Booking Service

```bash
cd D:\Codes\ConsultPro-Booking-System\booking-service
npm run dev
```

### Terminal 2: Payment Service

```bash
cd D:\Codes\ConsultPro-Booking-System\payment-service
npm run dev
```

### Terminal 3: Frontend

```bash
cd D:\Codes\ConsultPro-Booking-System\frontend
npm run dev
```

### Terminal 4: Stripe Listener

```powershell
C:\Users\ngaut\Downloads\stripe.exe listen --forward-to localhost:5001/api/v1/payments/webhook
```

---

## Manual Test Steps

1. Open frontend:

```text
http://localhost:5173
```

2. Login with Google.

3. Go to booking page.

4. Fill form:

```text
Name: Nishant Gautam
Email: your Gmail
Phone: 10-digit Indian number
Meeting Agenda: Need consultation for project
Date: Future date and time
Duration: 30, 60, or 90 minutes
```

5. Click **Book & Pay Securely**.

6. Complete Stripe test payment:

```text
4242 4242 4242 4242
12/34
123
110001
```

7. Return to dashboard.

8. Booking should show:

```text
Payment Status: PAID
Booking Status: CONFIRMED
Calendar Event ID: Created
Meeting Link: Google Meet URL
```

---

## Useful Debug Commands

### Trigger calendar creation manually for an already paid booking

```powershell
Invoke-RestMethod `
  -Method Patch `
  -Uri "http://localhost:5000/api/v1/bookings/YOUR_BOOKING_ID/status" `
  -Headers @{"x-internal-service-secret"="consultpro_internal_service_secret_123"} `
  -ContentType "application/json" `
  -Body '{"status":"CONFIRMED"}'
```

---

### Check Booking Service health

```text
http://localhost:5000/api/v1/health
```

---

### Check Payment Service health

```text
http://localhost:5001/api/v1/health
```

---

### Restart nodemon manually

Inside the running terminal:

```text
rs
```

---

## Known Notes and Assumptions

- The project uses Google OAuth for login.
- Booking creation requires the user to be logged in.
- Payment Service is separated from Booking Service for microservice design.
- Stripe Checkout is used instead of custom card input for better security.
- Stripe webhook must be running for payment status to update automatically.
- Google Calendar event creation depends on a valid Google refresh token with Calendar API scope.
- Old bookings that were paid before calendar logic was added may need manual status trigger.
- Notification/email service is planned but not fully implemented yet.

---

## Common Issues

## Stripe webhook secret missing

Error:

```text
STRIPE_WEBHOOK_SECRET is not configured
```

Fix:

```powershell
C:\Users\ngaut\Downloads\stripe.exe listen --forward-to localhost:5001/api/v1/payments/webhook
```

Copy `whsec_...` into payment-service `.env`.

---

## Stripe command not recognized

Use full path:

```powershell
C:\Users\ngaut\Downloads\stripe.exe login
```

---

## Calendar event not created

Check Booking Service terminal logs.

Common causes:

```text
GOOGLE_REFRESH_TOKEN missing
invalid_grant
insufficient authentication scopes
Google Calendar API not enabled
OAuth app test user missing
```

---

## 401 from internal routes

Make sure both services have the same value:

```env
INTERNAL_SERVICE_SECRET=consultpro_internal_service_secret_123
```

Payment Service must send:

```text
x-internal-service-secret
```

---

## MongoDB connection error

Use local MongoDB URI:

```env
MONGO_URI=mongodb://127.0.0.1:27017/consultpro
```

---

## Future Improvements

- Complete Notification Service for emails.
- Add admin role and protected admin-only dashboard.
- Add booking reschedule flow.
- Add cancellation flow with Stripe refund.
- Add Google Calendar event cancellation when booking is deleted.
- Add payment amount storage in Booking model.
- Add invoice/receipt download.
- Add deployment using Docker.
- Add Kubernetes manifests.
- Add GitHub Actions CI/CD.
- Add API rate limiting.
- Add centralized logging.
- Add service discovery or API gateway.
- Replace localStorage access token with more secure session handling.
- Add unit and integration tests.

---

## Author

**Nishant Gautam**

Full Stack / MERN Developer

9990058270

ngautam535@gmail.com

---

## Final Summary

ConsultPro Booking System demonstrates a full-stack, microservice-based consultation booking platform with Google login, Stripe payment, MongoDB-backed booking management, and Google Calendar integration. The system is designed with clean architecture, separated services, secure internal communication, modern frontend UI, and real-world payment/calendar workflows.
