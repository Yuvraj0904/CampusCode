import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import verifyEmailTemplate from "../templates/verifyEmailTemplate.js";
import sendEmail from "../utils/sendEmail.js";
import User from "../models/user.models.js";
import resetPasswordTemplate from "../templates/resetPasswordTemplate.js";
import asyncHandler from "../utils/asyncHandler.js";

// REGISTER
export const registerUser = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;

  if (!name || !username || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "All fields are required.",
    });
  }

  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "Email or username already exists.",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    username,
    email,
    password: hashedPassword,
  });

  const userResponse = user.toObject();
  delete userResponse.password;

  return res.status(201).json({
    success: true,
    message: "User registered successfully.",
    user: userResponse,
  });
});

// LOGIN
export const userLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "All fields are required.",
    });
  }

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password.",
    });
  }

  const token = jwt.sign(
    {
      userId: user._id,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );

  const userResponse = user.toObject();
  delete userResponse.password;
res.cookie("token", token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});
  return res.status(200).json({
    success: true,
    message: "Login successful.",
    user: userResponse,
  });
});

// IS AUTHENTICATED
export const isAuthenticated = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
});

// LOGOUT
export const userLogout = asyncHandler(async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
});

// FORGOT PASSWORD
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required.",
    });
  }

  // Generic success message — never reveal whether an email is registered
  const genericMessage =
    "If an account exists with this email, a password reset link has been sent.";

  const user = await User.findOne({ email });

  // If user doesn't exist, return generic 200 — do NOT generate token or send email
  if (!user) {
    return res.status(200).json({
      success: true,
      message: genericMessage,
    });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  user.resetPasswordToken = resetToken;
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

  await user.save();

  const resetLink = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

  const html = resetPasswordTemplate(resetLink);

  await sendEmail(user.email, "Reset Your CampusCode Password", html);

  return res.status(200).json({
    success: true,
    message: genericMessage,
  });
});

// RESET PASSWORD
export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired reset token.",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  user.password = hashedPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;

  await user.save();

  return res.status(200).json({
    success: true,
    message: "Password updated successfully.",
  });
});

// SEND VERIFICATION EMAIL
export const sendVerificationEmail = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  if (user.isVerified) {
    return res.status(400).json({
      success: false,
      message: "Email already verified.",
    });
  }

  const verifyToken = crypto.randomBytes(32).toString("hex");

  user.verifyToken = verifyToken;
  user.verifyTokenExpires = Date.now() + 15 * 60 * 1000;

  await user.save();

  const verifyLink = `${process.env.CLIENT_URL}/verify-email/${verifyToken}`;

  const html = verifyEmailTemplate(verifyLink);

  await sendEmail(user.email, "Verify Your CampusCode Account", html);

  return res.status(200).json({
    success: true,
    message: "Verification email sent successfully.",
  });
});

// VERIFY EMAIL
export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;

  const user = await User.findOne({
    verifyToken: token,
    verifyTokenExpires: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Invalid or expired verification link.",
    });
  }

  user.isVerified = true;
  user.verifyToken = undefined;
  user.verifyTokenExpires = undefined;

  await user.save();

  return res.status(200).json({
    success: true,
    message: "Email verified successfully.",
  });
});

// CHANGE PASSWORD (authenticated)
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Fetch user WITH password for comparison
  const user = await User.findById(req.user._id).select("+password");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Current password is incorrect.",
    });
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  return res.status(200).json({
    success: true,
    message: "Password changed successfully.",
  });
});

// DELETE ACCOUNT (authenticated, requires password)
export const deleteAccount = asyncHandler(async (req, res) => {
  const { password } = req.body;

  // Import dependencies (scoped to avoid hoisting issues)
  const { default: Post } = await import("../models/post.model.js");
  const { default: Comment } = await import("../models/comment.model.js");
  const { default: Notification } = await import(
    "../models/notification.model.js"
  );
  const { default: PointHistory } = await import(
    "../models/pointHistory.model.js"
  );
  const { default: cloudinary } = await import("../config/cloudinary.js");

  // Fetch the user with password for verification
  const user = await User.findById(req.user._id).select("+password");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  // Verify supplied password
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Incorrect password. Account deletion cancelled.",
    });
  }

  // 1. Delete avatar from Cloudinary (if present and is a Cloudinary URL)
  if (user.avatar && user.avatar.includes("cloudinary")) {
    try {
      // Extract public_id from URL: .../upload/v123456/<public_id>.ext
      const parts = user.avatar.split("/");
      const uploadIdx = parts.indexOf("upload");
      if (uploadIdx !== -1 && parts.length > uploadIdx + 2) {
        // skip the version segment (vXXXX) if present
        let publicIdWithExt = parts.slice(uploadIdx + 2).join("/");
        // handle version prefix (vXXX/)
        if (/^v\d+$/.test(parts[uploadIdx + 1])) {
          publicIdWithExt = parts.slice(uploadIdx + 2).join("/");
        }
        const publicId = publicIdWithExt.replace(/\.[^/.]+$/, "");
        await cloudinary.uploader.destroy(publicId);
      }
    } catch (_) {
      // Non-fatal: continue with deletion even if avatar removal fails
    }
  }

  // 2. Get all posts authored by this user
  const userPosts = await Post.find({ author: user._id });

  for (const post of userPosts) {
    // Delete post images from Cloudinary
    if (post.images && post.images.length > 0) {
      for (const image of post.images) {
        try {
          await cloudinary.uploader.destroy(image.public_id);
        } catch (_) {
          // Non-fatal
        }
      }
    }
    // Delete comments on this post
    await Comment.deleteMany({ post: post._id });
    // Delete notifications for this post
    await Notification.deleteMany({ post: post._id });
    // Delete point history for this post
    await PointHistory.deleteMany({
      referenceId: post._id,
      referenceModel: "Post",
    });
  }

  // 3. Delete all posts by this user
  await Post.deleteMany({ author: user._id });

  // 4. Delete comments authored by the user on other posts
  await Comment.deleteMany({ user: user._id });

  // 5. Delete notifications sent by or to this user
  await Notification.deleteMany({
    $or: [{ recipient: user._id }, { sender: user._id }],
  });

  // 6. Delete user's point history
  await PointHistory.deleteMany({ user: user._id });

  // 7. Remove user from other users' followers/following arrays
  await User.updateMany(
    { followers: user._id },
    { $pull: { followers: user._id } },
  );
  await User.updateMany(
    { following: user._id },
    { $pull: { following: user._id } },
  );

  // 8. Delete the user
  await User.findByIdAndDelete(user._id);

  // Clear the auth cookie
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  return res.status(200).json({
    success: true,
    message: "Account deleted successfully.",
  });
});

