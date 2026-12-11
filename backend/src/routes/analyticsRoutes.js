import { Router } from "express";
import { query } from "express-validator";
import { exportAnalyticsCsv, getAnalytics } from "../controllers/analyticsController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
const rangeValidation = [query("range").optional().isIn(["7d", "30d", "90d", "365d"])];

router.use(authenticate, authorize("Admin"));
router.get("/summary", rangeValidation, validate, getAnalytics);
router.get("/export.csv", rangeValidation, validate, exportAnalyticsCsv);

export default router;
