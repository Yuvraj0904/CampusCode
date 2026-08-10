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
    secure: false,
    sameSite: "lax",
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

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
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
    message: "Password reset email sent successfully.",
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
