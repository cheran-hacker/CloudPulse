import { query } from "express-validator";

export const listActivityValidation = [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1 }),
  query("action").optional().isString().isLength({ max: 80 }),
  query("actor").optional().isMongoId(),
  query("search").optional().isString().isLength({ max: 160 }),
  query("from").optional().isISO8601(),
  query("to").optional().isISO8601()
];
