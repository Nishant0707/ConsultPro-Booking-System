import User from "../models/User.js";

class UserRepository {
  /**
   * Create a new user.
   */
  async create(payload) {
    return await User.create(payload);
  }

  /**
   * Find user by MongoDB ObjectId.
   * Excludes refreshTokenHash by default because model has select:false.
   */
  async findById(id) {
    return await User.findOne({
      _id: id,
      isActive: true,
    }).lean();
  }

  /**
   * Find user by email.
   */
  async findByEmail(email) {
    return await User.findOne({
      email: email.toLowerCase(),
      isActive: true,
    }).lean();
  }

  /**
   * Find user by Google ID.
   */
  async findByGoogleId(googleId) {
    return await User.findOne({
      googleId,
      isActive: true,
    }).lean();
  }

  /**
   * Find user by email including refresh token hash.
   * Useful for refresh-token validation flows.
   */
  async findByEmailWithRefreshToken(email) {
    return await User.findOne({
      email: email.toLowerCase(),
      isActive: true,
    }).select("+refreshTokenHash");
  }

  /**
   * Find user by ID including refresh token hash.
   * Useful for refresh-token validation flows.
   */
  async findByIdWithRefreshToken(id) {
    return await User.findOne({
      _id: id,
      isActive: true,
    }).select("+refreshTokenHash");
  }

  /**
   * Find existing Google user or create a new one.
   */
  async findOrCreateGoogleUser(profile) {
    const email = profile.email.toLowerCase();

    let user = await User.findOne({
      $or: [{ googleId: profile.googleId }, { email }],
      isActive: true,
    });

    if (!user) {
      user = await User.create({
        googleId: profile.googleId,
        name: profile.name,
        email,
        avatar: profile.avatar || "",
        provider: "GOOGLE",
        lastLoginAt: new Date(),
      });

      return user.toJSON();
    }

    user.googleId = profile.googleId || user.googleId;
    user.name = profile.name || user.name;
    user.avatar = profile.avatar || user.avatar;
    user.lastLoginAt = new Date();

    await user.save();

    return user.toJSON();
  }

  /**
   * Update user by ID.
   */
  async updateById(id, payload) {
    return await User.findOneAndUpdate(
      {
        _id: id,
        isActive: true,
      },
      payload,
      {
        new: true,
        runValidators: true,
      }
    ).lean();
  }

  /**
   * Save refresh token hash for a user.
   */
  async updateRefreshTokenHash(id, refreshTokenHash) {
    return await User.findOneAndUpdate(
      {
        _id: id,
        isActive: true,
      },
      {
        refreshTokenHash,
        lastLoginAt: new Date(),
      },
      {
        new: true,
        runValidators: true,
      }
    );
  }

  /**
   * Remove refresh token hash during logout.
   */
  async clearRefreshTokenHash(id) {
    return await User.findOneAndUpdate(
      {
        _id: id,
        isActive: true,
      },
      {
        refreshTokenHash: null,
      },
      {
        new: true,
      }
    );
  }

  /**
   * Soft deactivate user.
   */
  async deactivateUser(id) {
    return await User.findOneAndUpdate(
      {
        _id: id,
        isActive: true,
      },
      {
        isActive: false,
      },
      {
        new: true,
      }
    ).lean();
  }

  /**
   * Check if user exists.
   */
  async exists(id) {
    return await User.exists({
      _id: id,
      isActive: true,
    });
  }

  /**
   * List users with pagination.
   * Useful for future admin dashboard.
   */
  async findAll({
    filter = {},
    page = 1,
    limit = 10,
    sort = { createdAt: -1 },
  }) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find({
        ...filter,
        isActive: true,
      })
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments({
        ...filter,
        isActive: true,
      }),
    ]);

    return {
      users,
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
}

export default new UserRepository();