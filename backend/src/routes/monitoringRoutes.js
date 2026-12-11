import { Router } from "express";
import { query } from "express-validator";
import { getOverview, getTelemetry } from "../controllers/monitoringController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();
const allowedRanges = ["1h", "6h", "24h", "7d", "30d"];
const rangeValidation = [query("range").optional().isIn(allowedRanges).withMessage("Use a supported range: 1h, 6h, 24h, 7d, or 30d")];

router.use(authenticate);
router.get("/telemetry", rangeValidation, validate, getTelemetry);
router.get("/overview", rangeValidation, validate, getOverview);

export default router;
