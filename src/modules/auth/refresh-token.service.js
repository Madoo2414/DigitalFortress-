import AppError from "../../shared/errors/AppError.js";

import { generateRandomToken, hashToken } from "../../shared/utils/token.js";

import refreshTokenRepository from "./refresh-token.repository.js";

const REFRESH_TOKEN_EXPIRES_IN = 7 * 24 * 60 * 60 * 1000;

const issueRefreshToken = async (userId) => {
  const refreshToken = generateRandomToken();

  const tokenHash = hashToken(refreshToken);

  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRES_IN);

  await refreshTokenRepository.create({
    user: userId,
    tokenHash,
    expiresAt,
  });

  return refreshToken;
};

const rotateRefreshToken = async (token) => {
  if (!token || typeof token !== "string") {
    throw new AppError("Refresh token is required", 400);
  }

  const tokenHash = hashToken(token);

  const storedToken = await refreshTokenRepository.findByTokenHash(tokenHash);

  if (!storedToken) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const revokedToken = await refreshTokenRepository.revokeIfActive(
    storedToken._id,
  );

  if (!revokedToken) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const newRefreshToken = await issueRefreshToken(storedToken.user);

  return {
    refreshToken: newRefreshToken,
    userId: storedToken.user.toString(),
  };
};

const revokeRefreshToken = async (token, userId) => {
  if (!token || typeof token !== "string") {
    return;
  }

  const tokenHash = hashToken(token);

  const storedToken = await refreshTokenRepository.findByTokenHash(
    tokenHash,
    userId,
  );

  if (!storedToken) {
    return;
  }

  await refreshTokenRepository.revoke(storedToken._id);
};

const revokeAllForUser = async (userId) => {
  if (!userId) {
    throw new AppError("User ID is required", 400);
  }

  return refreshTokenRepository.revokeAllForUser(userId);
};

const refreshTokenService = {
  issueRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  revokeAllForUser,
};

export default refreshTokenService;
