export function allowFields(...allowed) {
  const allowedFields = new Set(allowed);
  return (req, res, next) => {
    const unexpected = Object.keys(req.body || {}).filter((key) => !allowedFields.has(key));
    if (unexpected.length > 0) {
      return res.status(400).json({
        success: false,
        code: "UNEXPECTED_FIELDS",
        message: "Request contains unsupported fields",
        errors: unexpected.map((field) => ({ field, message: "This field is not accepted" }))
      });
    }
    next();
  };
}
