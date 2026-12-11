import { param } from "express-validator";

export const mongoIdValidation = [
  param("id").isMongoId().withMessage("A valid record id is required")
];
