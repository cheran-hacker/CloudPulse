import { Router } from "express";
import { body } from "express-validator";
import { submitContactMessage } from "../controllers/contactController.js";
import { allowFields } from "../middleware/allowFields.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.post(
  "/",
  allowFields("name", "email", "company", "topic", "message"),
  [
    body("name").trim().isLength({ min: 2, max: 120 }).withMessage("Name must be between 2 and 120 characters"),
    body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address"),
    body("company").optional().trim().isLength({ max: 160 }),
    body("topic").optional().isIn(["General Inquiry", "Architecture & Demo", "Security & RBAC", "Enterprise Support"]),
    body("message").trim().isLength({ min: 10, max: 4000 }).withMessage("Message must be at least 10 characters")
  ],
  validate,
  submitContactMessage
);

export default router;
