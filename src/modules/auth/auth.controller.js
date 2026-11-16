import authService from "./auth.service.js";
import ApiResponse from "../../shared/utils/ApiResponse.js";
import refreshTokenService from "./refresh-token.service.js";

const register = async (req, res) => {
  const user = await authService.register(req.body);

  return ApiResponse.success(
    res,
    user,
    "Registration successful. Please check your email to verify your account.",
    201,
  );
};

const verifyEmail = async (req, res) => {
  const token = req.body?.token || req.query?.token;

  const user = await authService.verifyEmail(token);

  return ApiResponse.success(res, user, "Email verified successfully.");
};

const login = async (req, res) => {
  const result = await authService.login(req.body);

  return ApiResponse.success(res, result, "Login successful.");
};

const getMe = async (req, res) => {
  const user = req.user;

  return ApiResponse.success(
    res,
    {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    },
    "User profile retrieved successfully.",
  );
};

const refresh = async (req, res) => {
  const { refreshToken } = req.body;

  const tokens = await authService.refreshAccessToken(refreshToken);

  return ApiResponse.success(res, tokens, "Tokens refreshed successfully.");
};

const forgotPassword = async (req, res) => {
  const result = await authService.forgotPassword(req.body);

  return ApiResponse.success(res, null, result.message);
};

const resetPassword = async (req, res) => {
  const result = await authService.resetPassword(req.body);

  return ApiResponse.success(res, null, result.message);
};

const logout = async (req, res) => {
  const { refreshToken } = req.body;

  await refreshTokenService.revokeRefreshToken(refreshToken, req.user._id);

  return ApiResponse.success(res, null, "Logged out successfully.");
};

const authController = {
  register,
  verifyEmail,
  login,
  getMe,
  refresh,
  forgotPassword,
  logout,
  resetPassword,
};

export default authController;
