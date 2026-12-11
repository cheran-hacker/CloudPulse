import { body, query } from "express-validator";

const severities = ["Critical", "High", "Medium", "Low"];
const statuses = ["Open", "Investigating", "Identified", "Monitoring"];

export const listIncidentValidation = [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1 }),
  query("severity").optional().isIn(severities),
  query("status").optional().isIn([...statuses, "Resolved"]),
  query("search").optional().isString().isLength({ max: 160 })
];

export const createIncidentValidation = [
  body("title").trim().isLength({ min: 3, max: 200 }),
  body("description").optional().trim().isLength({ max: 5000 }),
  body("severity").isIn(severities),
  body("service").optional({ nullable: true }).isMongoId()
];

export const updateIncidentStatusValidation = [
  body("status").isIn(statuses).withMessage("Use the resolution endpoint to resolve an incident")
];

export const assignIncidentValidation = [
  body("assignedTo").isMongoId()
];

export const addIncidentNoteValidation = [
  body("note").trim().isLength({ min: 2, max: 2000 })
];

export const resolveIncidentValidation = [
  body("resolution").trim().isLength({ min: 5, max: 5000 })
];
