import { Router } from "express";
import {
  listNotifications, markAllNotificationsRead, markNotificationRead
} from "../controllers/notificationController.js";
import { authenticate } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { mongoIdValidation } from "../validators/idValidators.js";
import { listNotificationValidation } from "../validators/settingsValidators.js";

const router = Router();

router.use(authenticate);
router.get("/", listNotificationValidation, validate, listNotifications);
router.patch("/read-all", markAllNotificationsRead);
router.patch("/:id/read", mongoIdValidation, validate, markNotificationRead);

export default router;
