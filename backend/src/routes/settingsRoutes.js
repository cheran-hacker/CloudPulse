import { Router } from "express";
import {
  changePassword, getConfiguration, getPreferences, getProfile,
  updateConfiguration, updatePreferences, updateProfile
} from "../controllers/settingsController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { allowFields } from "../middleware/allowFields.js";
import { validate } from "../middleware/validate.js";
import {
  changePasswordValidation, configurationValidation, preferencesValidation, updateProfileValidation
} from "../validators/settingsValidators.js";

const router = Router();

router.use(authenticate);
router.get("/profile", getProfile);
router.patch("/profile", allowFields("name", "avatarUrl"), updateProfileValidation, validate, updateProfile);
router.patch("/password", allowFields("currentPassword", "newPassword"), changePasswordValidation, validate, changePassword);
router.get("/preferences", getPreferences);
router.patch("/preferences", allowFields("theme", "notifications"), preferencesValidation, validate, updatePreferences);
router.get("/configuration", authorize("Admin"), getConfiguration);
router.patch(
  "/configuration",
  authorize("Admin"),
  allowFields("defaultEnvironment", "incidentAutoAssignEnabled", "cpuAlertThreshold", "memoryAlertThreshold"),
  configurationValidation,
  validate,
  updateConfiguration
);

export default router;
