import { Router } from "express";
import {
  createInfrastructure, deleteInfrastructure, getInfrastructure, listInfrastructure, updateInfrastructure
} from "../controllers/infrastructureController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { allowFields } from "../middleware/allowFields.js";
import { validate } from "../middleware/validate.js";
import { mongoIdValidation } from "../validators/idValidators.js";
import {
  createInfrastructureValidation, listInfrastructureValidation, updateInfrastructureValidation
} from "../validators/infrastructureValidators.js";

const router = Router();

router.use(authenticate);
router.get("/", listInfrastructureValidation, validate, listInfrastructure);
router.get("/:id", mongoIdValidation, validate, getInfrastructure);
router.post("/", authorize("Admin"), allowFields("name", "resourceId", "category", "provider", "region", "service", "environment", "status", "utilization", "tags"), createInfrastructureValidation, validate, createInfrastructure);
router.patch("/:id", authorize("Admin"), mongoIdValidation, allowFields("name", "resourceId", "category", "provider", "region", "service", "environment", "status", "utilization", "tags"), updateInfrastructureValidation, validate, updateInfrastructure);
router.delete("/:id", authorize("Admin"), mongoIdValidation, validate, deleteInfrastructure);

export default router;
