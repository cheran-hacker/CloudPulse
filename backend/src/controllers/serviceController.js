import mongoose from "mongoose";
import Incident from "../models/Incident.js";
import Infrastructure from "../models/Infrastructure.js";
import Service from "../models/Service.js";
import User from "../models/User.js";
import { recordActivity } from "../services/activityService.js";
import { escapeSearch, getPagination, paginationResult } from "../utils/listQuery.js";
import { success } from "../utils/apiResponse.js";

export async function listServices(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.environment) filter.environments = req.query.environment;
    if (req.query.search?.trim()) {
      const search = new RegExp(escapeSearch(req.query.search.trim()), "i");
      filter.$or = [{ name: search }, { slug: search }, { description: search }];
    }
    const [items, total] = await Promise.all([
      Service.find(filter)
        .populate("owner", "name email role")
        .populate("dependencies", "name slug status")
        .sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Service.countDocuments(filter)
    ]);
    success(res, { items }, "Services", 200, paginationResult(page, limit, total));
  } catch (error) {
    next(error);
  }
}

export async function getService(req, res, next) {
  try {
    const service = await Service.findById(req.params.id)
      .populate("owner", "name email role")
      .populate("dependencies", "name slug status")
      .lean();
    if (!service) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Service not found" });
    success(res, service);
  } catch (error) {
    next(error);
  }
}

async function validateServiceReferences(body, serviceId) {
  if (body.owner && !(await User.exists({ _id: body.owner }))) {
    const error = new Error("Service owner does not exist");
    error.status = 400;
    error.code = "INVALID_OWNER";
    throw error;
  }
  if (body.dependencies) {
    if (serviceId && body.dependencies.some((id) => id === serviceId)) {
      const error = new Error("A service cannot depend on itself");
      error.status = 400;
      error.code = "INVALID_DEPENDENCY";
      throw error;
    }
    const uniqueIds = [...new Set(body.dependencies)];
    const count = await Service.countDocuments({ _id: { $in: uniqueIds } });
    if (count !== uniqueIds.length) {
      const error = new Error("One or more service dependencies do not exist");
      error.status = 400;
      error.code = "INVALID_DEPENDENCY";
      throw error;
    }
  }
}

export async function createService(req, res, next) {
  try {
    const data = { ...req.body };
    if (Object.hasOwn(data, "ownerEmail")) {
      if (data.ownerEmail) {
        const owner = await User.findOne({ email: data.ownerEmail });
        if (!owner) {
          return res.status(400).json({ success: false, code: "INVALID_OWNER", message: "No user exists with that owner email" });
        }
        data.owner = owner._id;
      } else {
        data.owner = null;
      }
      delete data.ownerEmail;
    }
    await validateServiceReferences(data);
    const initialStatus = data.status || "Unknown";
    const service = await Service.create({
      ...data,
      healthHistory: [{ status: initialStatus, changedBy: req.user._id }]
    });
    await recordActivity({
      actor: req.user._id,
      action: "service.created",
      targetType: "Service",
      targetId: service._id,
      summary: `Created service ${service.name}`
    });
    success(res, service, "Service created", 201);
  } catch (error) {
    next(error);
  }
}

export async function updateService(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, code: "INVALID_ID", message: "Invalid service id" });
    }
    const data = { ...req.body };
    if (Object.hasOwn(data, "ownerEmail")) {
      if (data.ownerEmail) {
        const owner = await User.findOne({ email: data.ownerEmail });
        if (!owner) {
          return res.status(400).json({ success: false, code: "INVALID_OWNER", message: "No user exists with that owner email" });
        }
        data.owner = owner._id;
      } else {
        data.owner = null;
      }
    }
    delete data.ownerEmail;
    await validateServiceReferences(data, req.params.id);
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Service not found" });
    const previousStatus = service.status;
    service.set(data);
    if (service.status !== previousStatus) {
      service.healthHistory.push({ status: service.status, changedBy: req.user._id });
    }
    await service.save();
    await recordActivity({
      actor: req.user._id,
      action: "service.updated",
      targetType: "Service",
      targetId: service._id,
      summary: `Updated service ${service.name}`,
      metadata: previousStatus === service.status ? {} : { previousStatus, status: service.status }
    });
    success(res, service, "Service updated");
  } catch (error) {
    next(error);
  }
}

export async function deleteService(req, res, next) {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Service not found" });
    const [dependentCount, relatedIncidents, relatedInfrastructure] = await Promise.all([
      Service.countDocuments({ dependencies: service._id }),
      Incident.countDocuments({ service: service._id }),
      Infrastructure.countDocuments({ service: service._id })
    ]);
    if (dependentCount || relatedIncidents || relatedInfrastructure) {
      return res.status(409).json({
        success: false,
        code: "SERVICE_IN_USE",
        message: "Remove service dependencies and linked infrastructure, and resolve or reassign incidents before deleting this service"
      });
    }
    await service.deleteOne();
    await recordActivity({
      actor: req.user._id,
      action: "service.deleted",
      targetType: "Service",
      targetId: service._id,
      summary: `Deleted service ${service.name}`
    });
    success(res, { id: service._id }, "Service deleted");
  } catch (error) {
    next(error);
  }
}
