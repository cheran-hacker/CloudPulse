import Infrastructure from "../models/Infrastructure.js";
import Service from "../models/Service.js";
import { recordActivity } from "../services/activityService.js";
import { escapeSearch, getPagination, paginationResult } from "../utils/listQuery.js";
import { success } from "../utils/apiResponse.js";

export async function listInfrastructure(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    for (const key of ["environment", "status", "category"]) {
      if (req.query[key]) filter[key] = req.query[key];
    }
    if (req.query.search?.trim()) {
      const search = new RegExp(escapeSearch(req.query.search.trim()), "i");
      filter.$or = [{ name: search }, { resourceId: search }, { provider: search }, { region: search }];
    }
    const [items, total] = await Promise.all([
      Infrastructure.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Infrastructure.countDocuments(filter)
    ]);
    success(res, { items }, "Infrastructure resources", 200, paginationResult(page, limit, total));
  } catch (error) {
    next(error);
  }
}

export async function getInfrastructure(req, res, next) {
  try {
    const resource = await Infrastructure.findById(req.params.id).lean();
    if (!resource) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Infrastructure resource not found" });
    success(res, resource);
  } catch (error) {
    next(error);
  }
}

export async function createInfrastructure(req, res, next) {
  try {
    if (req.body.service && !(await Service.exists({ _id: req.body.service }))) {
      return res.status(400).json({ success: false, code: "INVALID_SERVICE", message: "Linked service does not exist" });
    }
    const resource = await Infrastructure.create(req.body);
    await recordActivity({
      actor: req.user._id,
      action: "resource.created",
      targetType: "Infrastructure",
      targetId: resource._id,
      summary: `Created infrastructure resource ${resource.name}`
    });
    success(res, resource, "Infrastructure resource created", 201);
  } catch (error) {
    next(error);
  }
}

export async function updateInfrastructure(req, res, next) {
  try {
    if (req.body.service && !(await Service.exists({ _id: req.body.service }))) {
      return res.status(400).json({ success: false, code: "INVALID_SERVICE", message: "Linked service does not exist" });
    }
    const resource = await Infrastructure.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!resource) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Infrastructure resource not found" });
    await recordActivity({
      actor: req.user._id,
      action: "resource.updated",
      targetType: "Infrastructure",
      targetId: resource._id,
      summary: `Updated infrastructure resource ${resource.name}`
    });
    success(res, resource, "Infrastructure resource updated");
  } catch (error) {
    next(error);
  }
}

export async function deleteInfrastructure(req, res, next) {
  try {
    const resource = await Infrastructure.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Infrastructure resource not found" });
    await recordActivity({
      actor: req.user._id,
      action: "resource.deleted",
      targetType: "Infrastructure",
      targetId: resource._id,
      summary: `Deleted infrastructure resource ${resource.name}`
    });
    success(res, { id: resource._id }, "Infrastructure resource deleted");
  } catch (error) {
    next(error);
  }
}
