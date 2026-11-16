import bcrypt from "bcrypt";

import userRepository from "../users/user.repository.js";
import AppError from "../../shared/errors/AppError.js";

import { generateRandomToken, hashToken } from "../../shared/utils/token.js";
import { generateToken } from "../../shared/utils/jwt.js";
import refreshTokenService from "./refresh-token.service.js";
import { env } from "../../config/env.js";

import emailService from "../../shared/services/email.service.js";
import buildVerificationEmail, {
  buildPasswordResetEmail,
} from "./auth.email.js";

const SALT_ROUNDS = 12;
const EMAIL_VERIFICATION_EXPIRES_IN = 15 * 60 * 1000;
const PASSWORD_RESET_EXPIRES_IN = 15 * 60 * 1000;

const register = async (userData) => {
  const { fullName, email, password } = userData;

  // 1. Check existing user
  const existingUser = await userRepository.findByEmail(email);

  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  // 2. Hash password
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // 3. Create user
  const user = await userRepository.create({
    fullName,
    email,
    password: hashedPassword,
  });

  // 4. Generate verification token
  const verificationToken = generateRandomToken();
  const verificationTokenHash = hashToken(verificationToken);

  // 5. Set expiration
  const verificationExpiresAt = new Date(
    Date.now() + EMAIL_VERIFICATION_EXPIRES_IN,
  );

  // 6. Save token hash
  await userRepository.updateEmailVerificationToken(
    user._id,
    verificationTokenHash,
    verificationExpiresAt,
  );

  // 7. Build verification URL
  const verificationUrl = `http://localhost:3000/api/v1/auth/verify-email?token=${verificationToken}`;

  // 8. Build email
  const verificationEmail = buildVerificationEmail({
    fullName,
    verificationUrl,
    verificationToken,
  });

  // 9. Send verification email
  await emailService.sendEmail({
    to: email,
    ...verificationEmail,
  });

  // 10. Return safe user data
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
  };
};

const verifyEmail = async (token) => {
  // 1. Validate token input
  if (!token || typeof token !== "string") {
    throw new AppError("Verification token is required", 400);
  }

  // 2. Hash received token
  const tokenHash = hashToken(token);

  // 3. Find user with valid verification token
  const user = await userRepository.findByEmailVerificationToken(tokenHash);

  if (!user) {
    throw new AppError("Invalid or expired verification token", 400);
  }

  // 4. Verify email and clear token data
  const verifiedUser = await userRepository.verifyEmail(user._id);

  if (!verifiedUser) {
    throw new AppError("Unable to verify email", 400);
  }

  // 5. Return safe user data
  return {
    id: verifiedUser._id,
    fullName: verifiedUser.fullName,
    email: verifiedUser.email,
    isEmailVerified: verifiedUser.isEmailVerified,
  };
};

const forgotPassword = async ({ email }) => {
  const user = await userRepository.findByEmail(email);

  // Return the same response whether the account exists or not.
  if (!user) {
    return {
      message:
        "If an account exists with this email, a password reset link will be sent.",
    };
  }

  // Generate a secure random token.
  const resetToken = generateRandomToken();

  // Store only its hash in the database.
  const tokenHash = hashToken(resetToken);

  const expiresAt = new Date(Date.now() + PASSWORD_RESET_EXPIRES_IN);

  await userRepository.updatePasswordResetToken(user._id, tokenHash, expiresAt);

  // Build the frontend reset URL.
  const resetUrl = new URL("/reset-password", env.FRONTEND_URL);

  resetUrl.searchParams.set("token", resetToken);

  // Build and send the email.
  const emailContent = buildPasswordResetEmail({
    fullName: user.fullName,
    resetUrl: resetUrl.toString(),
  });

  await emailService.sendEmail({
    to: user.email,
    ...emailContent,
  });

  return {
    message:
      "If an account exists with this email, a password reset link will be sent.",
  };
};

const resetPassword = async ({ token, password }) => {
  if (!token || typeof token !== "string") {
    throw new AppError("Invalid or expired reset token", 400);
  }

  // Hash the received reset token.
  const tokenHash = hashToken(token);

  // Find a user with a valid reset token.
  const user = await userRepository.findByPasswordResetToken(tokenHash);

  if (!user) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  // Hash the new password.
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Update password and consume the reset token atomically.
  const updatedUser = await userRepository.resetPassword(
    user._id,
    tokenHash,
    hashedPassword,
  );

  if (!updatedUser) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  // Revoke all existing refresh sessions.
  await refreshTokenService.revokeAllForUser(user._id);

  return {
    message: "Password has been reset successfully.",
  };
};

const login = async ({ email, password }) => {
  // 1. Find user with password hash
  const user = await userRepository.findByEmailWithPassword(email);

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  // 2. Compare password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401);
  }

  // 3. Check email verification
  if (!user.isEmailVerified) {
    throw new AppError("Please verify your email before logging in", 403);
  }

  // 4. Generate access token
  const accessToken = generateToken({
    userId: user._id.toString(),
  });

  // Issue refresh token
  const refreshToken = await refreshTokenService.issueRefreshToken(user._id);

  // 5. Return safe user data
  return {
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    },
    accessToken,
    refreshToken,
  };
};

const refreshAccessToken = async (token) => {
  // 1. Rotate the refresh token
  const result = await refreshTokenService.rotateRefreshToken(token);

  // 2. Generate a new access token
  const accessToken = generateToken({
    userId: result.userId,
  });

  // 3. Return both tokens
  return {
    accessToken,
    refreshToken: result.refreshToken,
  };
};

const authService = {
  register,
  verifyEmail,
  forgotPassword,
  login,
  refreshAccessToken,
  resetPassword,
};

export default authService;
