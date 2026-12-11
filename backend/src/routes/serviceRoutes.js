import { Router } from "express";
import { createService, deleteService, getService, listServices, updateService } from "../controllers/serviceController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { allowFields } from "../middleware/allowFields.js";
import { validate } from "../middleware/validate.js";
import { createServiceValidation, listServiceValidation, updateServiceValidation } from "../validators/serviceValidators.js";
import { mongoIdValidation } from "../validators/idValidators.js";

const router = Router();

router.use(authenticate);
router.get("/", listServiceValidation, validate, listServices);
router.get("/:id", mongoIdValidation, validate, getService);
router.post("/", authorize("Admin"), allowFields("name", "slug", "description", "owner", "ownerEmail", "dependencies", "environments", "status"), createServiceValidation, validate, createService);
router.patch("/:id", authorize("Admin"), mongoIdValidation, allowFields("name", "slug", "description", "owner", "ownerEmail", "dependencies", "environments", "status"), updateServiceValidation, validate, updateService);
router.delete("/:id", authorize("Admin"), mongoIdValidation, validate, deleteService);

export default router;
