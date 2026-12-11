import { Router } from "express";
import { getMe, login, registerDemo } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { loginValidation } from "../validators/authValidators.js";
import { body } from "express-validator";

const router = Router();

router.post("/login", loginValidation, validate, login);
router.post("/demo/register", [
  body("name").trim().isLength({ min: 2, max: 120 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 8 }),
  body("role").not().exists().withMessage("Roles are assigned by an administrator")
], validate, registerDemo);
router.get("/me", authenticate, getMe);

export default router;
