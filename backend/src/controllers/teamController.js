import bcrypt from "bcryptjs";
import Team from "../models/Team.js";
import User from "../models/User.js";
import { recordActivity } from "../services/activityService.js";
import { escapeSearch, getPagination, paginationResult } from "../utils/listQuery.js";
import { success } from "../utils/apiResponse.js";

async function findMembers(memberIds) {
  const ids = [...new Set(memberIds || [])];
  const users = await User.find({ _id: { $in: ids }, status: "Active" }).select("_id role").lean();
  if (users.length !== ids.length) {
    const error = new Error("Every team member must be an active user");
    error.status = 400;
    error.code = "INVALID_TEAM_MEMBER";
    throw error;
  }
  return users.map((user) => ({ user: user._id, role: user.role }));
}

export async function listUsers(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    for (const key of ["role", "status"]) if (req.query[key]) filter[key] = req.query[key];
    if (req.query.search?.trim()) {
      const search = new RegExp(escapeSearch(req.query.search.trim()), "i");
      filter.$or = [{ name: search }, { email: search }];
    }
    const [items, total] = await Promise.all([
      User.find(filter).select("name email role status avatarUrl lastLoginAt createdAt isDemo").sort({ name: 1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter)
    ]);
    success(res, { items }, "Team users", 200, paginationResult(page, limit, total));
  } catch (error) {
    next(error);
  }
}

export async function createUser(req, res, next) {
  try {
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      passwordHash: await bcrypt.hash(req.body.password, 12),
      role: req.body.role,
      status: "Active"
    });
    await recordActivity({
      actor: req.user._id,
      action: "team.updated",
      targetType: "User",
      targetId: user._id,
      summary: `Added ${user.name} to the workspace as ${user.role}`
    });
    success(res, user.toSafeObject(), "Team member added", 201);
  } catch (error) {
    next(error);
  }
}

export async function updateUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Team member not found" });
    const nextRole = req.body.role ?? user.role;
    const nextStatus = req.body.status ?? user.status;
    if (user.role === "Admin" && (nextRole !== "Admin" || nextStatus !== "Active")) {
      const activeAdmins = await User.countDocuments({ role: "Admin", status: "Active" });
      if (activeAdmins <= 1) {
        return res.status(409).json({ success: false, code: "LAST_ACTIVE_ADMIN", message: "The workspace must retain at least one active administrator" });
      }
    }
    if (req.body.name !== undefined) user.name = req.body.name;
    user.role = nextRole;
    user.status = nextStatus;
    await user.save();
    await Team.updateMany(
      { "members.user": user._id },
      { $set: { "members.$[member].role": user.role } },
      { arrayFilters: [{ "member.user": user._id }] }
    );
    await recordActivity({
      actor: req.user._id,
      action: "team.updated",
      targetType: "User",
      targetId: user._id,
      summary: `Updated workspace member ${user.name} (${user.role}, ${user.status})`
    });
    success(res, user.toSafeObject(), "Team member updated");
  } catch (error) {
    next(error);
  }
}

export async function listTeams(req, res, next) {
  try {
    const teams = await Team.find().populate("members.user", "name email role status").sort({ name: 1 }).lean();
    success(res, { items: teams }, "Teams");
  } catch (error) {
    next(error);
  }
}

export async function createTeam(req, res, next) {
  try {
    const members = await findMembers(req.body.memberIds);
    const team = await Team.create({ name: req.body.name, description: req.body.description || "", members });
    await recordActivity({
      actor: req.user._id,
      action: "team.updated",
      targetType: "Team",
      targetId: team._id,
      summary: `Created team ${team.name}`
    });
    success(res, team, "Team created", 201);
  } catch (error) {
    next(error);
  }
}

export async function updateTeam(req, res, next) {
  try {
    const members = req.body.memberIds === undefined ? undefined : await findMembers(req.body.memberIds);
    const update = {};
    if (req.body.name !== undefined) update.name = req.body.name;
    if (req.body.description !== undefined) update.description = req.body.description;
    if (members !== undefined) update.members = members;
    const team = await Team.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true });
    if (!team) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Team not found" });
    await recordActivity({
      actor: req.user._id,
      action: "team.updated",
      targetType: "Team",
      targetId: team._id,
      summary: `Updated team ${team.name}`
    });
    success(res, team, "Team updated");
  } catch (error) {
    next(error);
  }
}

export async function deleteTeam(req, res, next) {
  try {
    const team = await Team.findByIdAndDelete(req.params.id);
    if (!team) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Team not found" });
    await recordActivity({
      actor: req.user._id,
      action: "team.updated",
      targetType: "Team",
      targetId: team._id,
      summary: `Deleted team ${team.name}`
    });
    success(res, { id: team._id }, "Team deleted");
  } catch (error) {
    next(error);
  }
}
