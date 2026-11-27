import User from "../models/User.js";
import { generateToken } from "../utils/generateToken.js";

// @desc   Authenticate user (username or email) & return JWT
// @route  POST /api/auth/login
// @access Public
export const loginUser = async (req, res, next) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400);
      return next(new Error("Please enter both username/email and password"));
    }

    const loginKey = username.trim().toLowerCase();

    // Explicitly include password so matchPassword() can verify it
    const user = await User.findOne({
      $or: [{ username: loginKey }, { email: loginKey }],
    }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      return next(new Error("Invalid username or password"));
    }

    if (user.status !== "Enabled") {
      res.status(403);
      return next(new Error("Your account is disabled. Contact HR Admin."));
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        status: user.status,
        employeeId: user.employeeId,
        lastLogin: user.lastLogin,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Get currently logged-in user's profile
// @route  GET /api/auth/me
// @access Private (requires valid JWT)
export const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc   Change logged-in user's password
// @route  PUT /ap/auth/change-password
// @access Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400);
      return next(
        new Error("Both currentPassword and newPassword are required"),
      );
    }

    if (newPassword.length < 6) {
      res.status(400);
      return next(new Error("New password must be at least 6 characters"));
    }

    if (currentPassword == newPassword) {
      res.status(400);
      return next(
        new Error("New password must be different from current password"),
      );
    }

    const user = await User.findById(req.user._id).select("+password");
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      res.status(401);
      return next(new Error("Current password is incorrect"));
    }

    user.password = newPassword; // pre-save hook automatically hashes this
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });
  } catch (error) {
    next(error);
  }
};
