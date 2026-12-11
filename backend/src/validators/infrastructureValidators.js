import { body, query } from "express-validator";

const categories = ["Virtual machine", "Container", "Database", "Storage", "Network", "Cloud service"];
const environments = ["Development", "Testing", "Staging", "Production"];
const statuses = ["Healthy", "Degraded", "Critical", "Maintenance", "Unknown"];

export const listInfrastructureValidation = [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1 }),
  query("environment").optional().isIn(environments),
  query("status").optional().isIn(statuses),
  query("category").optional().isIn(categories),
  query("search").optional().isString().isLength({ max: 120 })
];

export const createInfrastructureValidation = [
  body("name").trim().isLength({ min: 2, max: 160 }),
  body("resourceId").trim().isLength({ min: 2, max: 160 }),
  body("category").isIn(categories),
  body("provider").optional().trim().isLength({ max: 120 }),
  body("region").optional().trim().isLength({ max: 120 }),
  body("service").optional({ nullable: true }).isMongoId(),
  body("environment").isIn(environments),
  body("status").optional().isIn(statuses),
  ...["cpu", "memory", "storage"].map((key) =>
    body(`utilization.${key}`).optional({ nullable: true }).isFloat({ min: 0, max: 100 })
  ),
  body("tags").optional().isArray({ max: 30 }),
  body("tags.*").optional().isString().trim().isLength({ max: 40 })
];

export const updateInfrastructureValidation = [
  body().custom((value) => Object.keys(value).length > 0).withMessage("Provide at least one field to update"),
  body("name").optional().trim().isLength({ min: 2, max: 160 }),
  body("resourceId").optional().trim().isLength({ min: 2, max: 160 }),
  body("category").optional().isIn(categories),
  body("provider").optional().trim().isLength({ max: 120 }),
  body("region").optional().trim().isLength({ max: 120 }),
  body("service").optional({ nullable: true }).isMongoId(),
  body("environment").optional().isIn(environments),
  body("status").optional().isIn(statuses),
  ...["cpu", "memory", "storage"].map((key) =>
    body(`utilization.${key}`).optional({ nullable: true }).isFloat({ min: 0, max: 100 })
  ),
  body("tags").optional().isArray({ max: 30 }),
  body("tags.*").optional().isString().trim().isLength({ max: 40 })
];
