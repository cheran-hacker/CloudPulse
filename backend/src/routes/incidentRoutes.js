import { Router } from "express";
import {
  addIncidentNote, assignIncident, createIncident, getIncident,
  listIncidentAssignees, listIncidents, resolveIncident, updateIncidentStatus
} from "../controllers/incidentController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { allowFields } from "../middleware/allowFields.js";
import { validate } from "../middleware/validate.js";
import { mongoIdValidation } from "../validators/idValidators.js";
import {
  addIncidentNoteValidation, assignIncidentValidation, createIncidentValidation,
  listIncidentValidation, resolveIncidentValidation, updateIncidentStatusValidation
} from "../validators/incidentValidators.js";

const router = Router();

router.use(authenticate);
router.get("/", listIncidentValidation, validate, listIncidents);
router.get("/assignees", authorize("Admin"), listIncidentAssignees);
router.post("/", authorize("Admin"), allowFields("title", "description", "severity", "service"), createIncidentValidation, validate, createIncident);
router.get("/:id", mongoIdValidation, validate, getIncident);
router.patch("/:id/assign", authorize("Admin"), mongoIdValidation, allowFields("assignedTo"), assignIncidentValidation, validate, assignIncident);
router.patch("/:id/status", authorize("Admin", "Engineer"), mongoIdValidation, allowFields("status"), updateIncidentStatusValidation, validate, updateIncidentStatus);
router.post("/:id/notes", authorize("Admin", "Engineer"), mongoIdValidation, allowFields("note"), addIncidentNoteValidation, validate, addIncidentNote);
router.post("/:id/resolve", authorize("Admin", "Engineer"), mongoIdValidation, allowFields("resolution"), resolveIncidentValidation, validate, resolveIncident);

export default router;
