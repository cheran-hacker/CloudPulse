import { body, query } from "express-validator";

export const updateProfileValidation = [
  body().custom((value) => Object.keys(value).length > 0),
  body("name").optional().trim().isLength({ min: 2, max: 120 }),
  body("avatarUrl").optional({ nullable: true }).isURL({ protocols: ["http", "https"], require_protocol: true }).isLength({ max: 500 })
];

export const changePasswordValidation = [
  body("currentPassword").isString().isLength({ min: 8, max: 128 }),
  body("newPassword").isString().isLength({ min: 12, max: 128 })
];

export const preferencesValidation = [
  body().custom((value) => Object.keys(value).length > 0),
  body("theme").optional().isIn(["dark", "light"]),
  ...["incidents", "system", "email"].map((key) => body(`notifications.${key}`).optional().isBoolean()),
  body("notifications").optional().isObject()
];

export const configurationValidation = [
  body().custom((value) => Object.keys(value).length > 0),
  body("defaultEnvironment").optional().isIn(["Development", "Testing", "Staging", "Production"]),
  body("incidentAutoAssignEnabled").optional().isBoolean(),
  body("cpuAlertThreshold").optional().isFloat({ min: 1, max: 100 }),
  body("memoryAlertThreshold").optional().isFloat({ min: 1, max: 100 })
];

export const listNotificationValidation = [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1 })
];
