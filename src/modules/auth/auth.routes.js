import { Router } from "express";

import authController from "./auth.controller.js";

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./auth.validation.js";

import validate from "../../middlewares/validate.middleware.js";
import authenticate from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", validate(registerSchema), authController.register);

router.post("/verify-email", authController.verifyEmail);
router.get("/verify-email", authController.verifyEmail);

router.post("/login", validate(loginSchema), authController.login);

router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  authController.forgotPassword,
);

router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  authController.resetPassword,
);

router.get("/me", authenticate, authController.getMe);

router.post("/refresh", authController.refresh);

router.post("/logout", authenticate, authController.logout);

export default router;
