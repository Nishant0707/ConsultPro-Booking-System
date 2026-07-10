import Booking from "../models/Booking.js";

class BookingRepository {
  /**
   * Create a new booking
   */
  async create(payload) {
    return await Booking.create(payload);
  }

  /**
   * Find booking by ID
   */
  async findById(id) {
    return await Booking.findOne({
      _id: id,
      isDeleted: false,
    })
      .populate("user", "name email")
      .lean();
  }

  /**
   * Find booking by email
   */
  async findByEmail(email) {
    return await Booking.find({
      email: email.toLowerCase(),
      isDeleted: false,
    }).lean();
  }

  /**
   * Get all bookings with pagination
   */
  async findAll({
    filter = {},
    page = 1,
    limit = 10,
    sort = { createdAt: -1 },
  }) {
    const skip = (page - 1) * limit;

    const [bookings, total] = await Promise.all([
      Booking.find({
        ...filter,
        isDeleted: false,
      })
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate("user", "name email")
        .lean(),

      Booking.countDocuments({
        ...filter,
        isDeleted: false,
      }),
    ]);

    return {
      bookings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Update booking
   */
  async update(id, payload) {
    return await Booking.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false,
      },
      payload,
      {
        new: true,
        runValidators: true,
      }
    ).lean();
  }

  /**
   * Soft Delete
   */
  async softDelete(id) {
    return await Booking.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false,
      },
      {
        isDeleted: true,
        deletedAt: new Date(),
      },
      {
        new: true,
      }
    ).lean();
  }

  /**
   * Check booking exists
   */
  async exists(id) {
    return await Booking.exists({
      _id: id,
      isDeleted: false,
    });
  }

  /**
   * Count bookings
   */
  async count(filter = {}) {
    return await Booking.countDocuments({
      ...filter,
      isDeleted: false,
    });
  }

  /**
   * Find overlapping booking
   */
  async findConflictingBooking(meetingDate) {
    return await Booking.findOne({
      meetingDate,
      bookingStatus: {
        $in: ["PENDING", "CONFIRMED"],
      },
      paymentStatus: {
        $ne: "FAILED",
      },
      isDeleted: false,
    }).lean();
  }

  /**
   * Update payment details
   */
  async updatePayment(id, payload) {
    return await Booking.findOneAndUpdate(
      {
        _id: id,
      },
      {
        $set: {
          paymentStatus: payload.paymentStatus,
          paymentIntentId: payload.paymentIntentId,
          stripeSessionId: payload.stripeSessionId,
        },
      },
      {
        new: true,
      }
    ).lean();
  }

  /**
   * Update calendar details
   */
  async updateCalendar(id, payload) {
    return await Booking.findOneAndUpdate(
      {
        _id: id,
      },
      {
        $set: {
          calendarEventId: payload.calendarEventId,
          meetingLink: payload.meetingLink,
        },
      },
      {
        new: true,
      }
    ).lean();
  }

  /**
   * Update booking status
   */
  async updateStatus(id, status) {
    return await Booking.findOneAndUpdate(
      {
        _id: id,
        isDeleted: false,
      },
      {
        bookingStatus: status,
      },
      {
        new: true,
      }
    ).lean();
  }

  /**
   * Get user's bookings
   */
  async findByUser(userId) {
    return await Booking.find({
      user: userId,
      isDeleted: false,
    })
      .sort({
        createdAt: -1,
      })
      .lean();
  }
}

export default new BookingRepository();