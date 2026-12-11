import { body, query } from "express-validator";

export const listTeamUsersValidation = [
  query("page").optional().isInt({ min: 1 }),
  query("limit").optional().isInt({ min: 1 }),
  query("search").optional().isString().isLength({ max: 120 }),
  query("role").optional().isIn(["Admin", "Engineer", "Viewer"]),
  query("status").optional().isIn(["Active", "Invited", "Suspended"])
];

export const createTeamUserValidation = [
  body("name").trim().isLength({ min: 2, max: 120 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isLength({ min: 12, max: 128 }),
  body("role").isIn(["Admin", "Engineer", "Viewer"])
];

export const updateTeamUserValidation = [
  body().custom((value) => Object.keys(value).length > 0),
  body("name").optional().trim().isLength({ min: 2, max: 120 }),
  body("role").optional().isIn(["Admin", "Engineer", "Viewer"]),
  body("status").optional().isIn(["Active", "Invited", "Suspended"])
];

export const createTeamValidation = [
  body("name").trim().isLength({ min: 2, max: 120 }),
  body("description").optional().trim().isLength({ max: 500 }),
  body("memberIds").optional().isArray({ max: 100 }),
  body("memberIds.*").optional().isMongoId()
];

export const updateTeamValidation = [
  body().custom((value) => Object.keys(value).length > 0),
  body("name").optional().trim().isLength({ min: 2, max: 120 }),
  body("description").optional().trim().isLength({ max: 500 }),
  body("memberIds").optional().isArray({ max: 100 }),
  body("memberIds.*").optional().isMongoId()
];
