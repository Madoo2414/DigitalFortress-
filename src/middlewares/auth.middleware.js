import AppError from "../shared/errors/AppError.js";

import { verifyToken } from "../shared/utils/jwt.js";

import userRepository from "../modules/users/user.repository.js";

const authenticate = async (req, res, next) => {
  try {
    // 1. Read Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }

    // 2. Extract JWT
    const accessToken = authHeader.split(" ")[1];

    if (!accessToken) {
      throw new AppError("Authentication required", 401);
    }

    // 3. Verify JWT signature and expiration
    const decoded = verifyToken(accessToken);

    // 4. Find user from token payload
    const user = await userRepository.findById(decoded.userId);

    if (!user) {
      throw new AppError("User no longer exists", 401);
    }

    // 5. Attach authenticated user to request
    req.user = user;

    // 6. Continue to the next middleware/controller
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Access token has expired", 401));
    }

    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Invalid access token", 401));
    }

    next(error);
  }
};

export default authenticate;
