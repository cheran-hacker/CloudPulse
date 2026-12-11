import { body } from "express-validator";

export const loginValidation = [
  body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address"),
  body("password").isString().isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
];
