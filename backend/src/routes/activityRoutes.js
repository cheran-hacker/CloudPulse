import { Router } from "express";
import { listActivity, listActivityActors } from "../controllers/activityController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { listActivityValidation } from "../validators/activityValidators.js";

const router = Router();

router.use(authenticate);
router.get("/actors", listActivityActors);
router.get("/", listActivityValidation, validate, listActivity);

export default router;
