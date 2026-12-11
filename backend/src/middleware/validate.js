import { validationResult } from "express-validator";

export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  return res.status(400).json({
    success: false,
    code: "VALIDATION_ERROR",
    message: "Please correct the highlighted fields",
    errors: result.array().map((error) => ({
      field: error.path,
      message: error.msg
    }))
  });
}
