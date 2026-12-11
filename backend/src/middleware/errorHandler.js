export function notFoundHandler(req, res, next) {
  next({ status: 404, code: "NOT_FOUND", message: `Route ${req.method} ${req.originalUrl} not found` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = error.status
    || (error.code === 11000 ? 409 : null)
    || (error.name === "ValidationError" || error.name === "CastError" ? 400 : 500);
  const payload = {
    success: false,
    message: error.code === 11000 ? "A record with the same unique value already exists" : error.message || "Internal server error",
    code: error.code === 11000 ? "DUPLICATE_RECORD" : error.name === "ValidationError" ? "VALIDATION_ERROR" : error.code || "INTERNAL_ERROR"
  };

  if (error.errors) {
    payload.errors = error.errors;
  }

  if (process.env.NODE_ENV !== "production" && status === 500) {
    payload.stack = error.stack;
  }

  res.status(status).json(payload);
}
