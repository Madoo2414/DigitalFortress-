import AppError from "../shared/errors/AppError.js";

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      const error = new AppError("Validation failed", 400);

      error.errors = errors;

      return next(error);
    }

    req.body = result.data;

    next();
  };
};

export default validate;
