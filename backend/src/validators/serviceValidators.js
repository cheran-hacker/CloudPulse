import { body, query } from "express-validator";

const environments = ["Development", "Testing", "Staging", "Production"];
const statuses = ["Operational", "Degraded", "Critical", "Maintenance", "Unknown"];

export const listServiceValidation = [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1 }),
  query("environment").optional().isIn(environments),
  query("status").optional().isIn(statuses),
  query("search").optional().isString().isLength({ max: 120 })
];

const serviceFields = (required) => [
  body("name").if(() => required).trim().isLength({ min: 2, max: 160 }),
  body("name").if(() => !required).optional().trim().isLength({ min: 2, max: 160 }),
  body("slug").if(() => required).trim().matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).isLength({ max: 160 }),
  body("slug").if(() => !required).optional().trim().matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).isLength({ max: 160 }),
  body("description").optional().trim().isLength({ max: 1000 }),
  body("owner").optional({ nullable: true }).isMongoId(),
  body("ownerEmail").optional({ checkFalsy: true }).isEmail().normalizeEmail(),
  body("dependencies").optional().isArray({ max: 50 }),
  body("dependencies.*").optional().isMongoId(),
  body("environments").optional().isArray({ max: 4 }),
  body("environments.*").optional().isIn(environments),
  body("status").optional().isIn(statuses)
];

export const createServiceValidation = serviceFields(true);
export const updateServiceValidation = [
  body().custom((value) => Object.keys(value).length > 0).withMessage("Provide at least one field to update"),
  ...serviceFields(false)
];
