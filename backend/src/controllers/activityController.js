import ActivityLog from "../models/ActivityLog.js";
import User from "../models/User.js";
import { escapeSearch, getPagination, paginationResult } from "../utils/listQuery.js";
import { success } from "../utils/apiResponse.js";

export async function listActivity(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.action) filter.action = req.query.action;
    if (req.query.actor) filter.actor = req.query.actor;
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) filter.createdAt.$gte = new Date(req.query.from);
      if (req.query.to) filter.createdAt.$lte = new Date(req.query.to);
    }
    if (req.query.search?.trim()) {
      filter.summary = new RegExp(escapeSearch(req.query.search.trim()), "i");
    }
    const [items, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate("actor", "name email role")
        .sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ActivityLog.countDocuments(filter)
    ]);
    success(res, { items }, "Activity log", 200, paginationResult(page, limit, total));
  } catch (error) {
    next(error);
  }
}

export async function listActivityActors(req, res, next) {
  try {
    const actorIds = await ActivityLog.distinct("actor", { actor: { $ne: null } });
    const actors = await User.find({ _id: { $in: actorIds } }).select("name email role").sort({ name: 1 }).lean();
    success(res, { items: actors }, "Activity users");
  } catch (error) {
    next(error);
  }
}
