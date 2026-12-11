import { Router } from "express";
import {
  createTeam, createUser, deleteTeam, listTeams, listUsers, updateTeam, updateUser
} from "../controllers/teamController.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { allowFields } from "../middleware/allowFields.js";
import { validate } from "../middleware/validate.js";
import { mongoIdValidation } from "../validators/idValidators.js";
import {
  createTeamUserValidation, createTeamValidation, listTeamUsersValidation,
  updateTeamUserValidation, updateTeamValidation
} from "../validators/teamValidators.js";

const router = Router();

router.use(authenticate, authorize("Admin"));
router.get("/users", listTeamUsersValidation, validate, listUsers);
router.post("/users", allowFields("name", "email", "password", "role"), createTeamUserValidation, validate, createUser);
router.patch("/users/:id", mongoIdValidation, allowFields("name", "role", "status"), updateTeamUserValidation, validate, updateUser);
router.get("/", listTeams);
router.post("/", allowFields("name", "description", "memberIds"), createTeamValidation, validate, createTeam);
router.patch("/:id", mongoIdValidation, allowFields("name", "description", "memberIds"), updateTeamValidation, validate, updateTeam);
router.delete("/:id", mongoIdValidation, validate, deleteTeam);

export default router;
