import Incident from "../models/Incident.js";
import Service from "../models/Service.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { recordActivity } from "../services/activityService.js";
import { allowedIncidentTransitions, canManageIncident, canTransitionIncident } from "../services/incidentLifecycle.js";
import { escapeSearch, getPagination, paginationResult } from "../utils/listQuery.js";
import { success } from "../utils/apiResponse.js";

const notFound = (res) => res.status(404).json({ success: false, code: "NOT_FOUND", message: "Incident not found" });
const forbidden = (res) => res.status(403).json({ success: false, code: "FORBIDDEN", message: "Only an admin or the assigned engineer can modify this incident" });

async function findManageableIncident(req, res) {
  const incident = await Incident.findById(req.params.id);
  if (!incident) {
    notFound(res);
    return null;
  }
  if (!canManageIncident(req.user, incident)) {
    forbidden(res);
    return null;
  }
  return incident;
}

export async function listIncidents(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    for (const key of ["severity", "status"]) {
      if (req.query[key]) filter[key] = req.query[key];
    }
    if (req.query.search?.trim()) {
      const search = new RegExp(escapeSearch(req.query.search.trim()), "i");
      filter.$or = [{ title: search }, { description: search }];
    }
    const [items, total] = await Promise.all([
      Incident.find(filter)
        .populate("service", "name slug status")
        .populate("assignedTo", "name email role")
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Incident.countDocuments(filter)
    ]);
    success(res, { items }, "Incidents", 200, paginationResult(page, limit, total));
  } catch (error) {
    next(error);
  }
}

export async function getIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate("service", "name slug status")
      .populate("assignedTo", "name email role")
      .populate("createdBy", "name email role")
      .populate("resolvedBy", "name email role")
      .populate("timeline.actor", "name email role")
      .lean();
    if (!incident) return notFound(res);
    success(res, { ...incident, allowedTransitions: req.user.role === "Admin" || canManageIncident(req.user, incident) ? allowedIncidentTransitions(incident.status) : [] });
  } catch (error) {
    next(error);
  }
}

export async function listIncidentAssignees(req, res, next) {
  try {
    const users = await User.find({ role: "Engineer", status: "Active" }).select("name email role").sort({ name: 1 }).lean();
    success(res, { items: users }, "Active engineers");
  } catch (error) {
    next(error);
  }
}

export async function createIncident(req, res, next) {
  try {
    if (req.body.service && !(await Service.exists({ _id: req.body.service }))) {
      return res.status(400).json({ success: false, code: "INVALID_SERVICE", message: "Linked service does not exist" });
    }
    const incident = await Incident.create({
      ...req.body,
      createdBy: req.user._id,
      timeline: [{ type: "created", message: "Incident created", actor: req.user._id }]
    });
    await recordActivity({
      actor: req.user._id,
      action: "incident.created",
      targetType: "Incident",
      targetId: incident._id,
      summary: `Created ${incident.severity.toLowerCase()} incident: ${incident.title}`
    });
    success(res, incident, "Incident created", 201);
  } catch (error) {
    next(error);
  }
}

export async function assignIncident(req, res, next) {
  try {
    const incident = await Incident.findById(req.params.id);
    if (!incident) return notFound(res);
    if (incident.status === "Resolved") {
      return res.status(409).json({ success: false, code: "INCIDENT_RESOLVED", message: "Resolved incidents cannot be reassigned" });
    }
    const engineer = await User.findOne({ _id: req.body.assignedTo, role: "Engineer", status: "Active" });
    if (!engineer) {
      return res.status(400).json({ success: false, code: "INVALID_ASSIGNEE", message: "Assign incidents to an active engineer" });
    }
    incident.assignedTo = engineer._id;
    incident.timeline.push({ type: "assignment", message: `Assigned to ${engineer.name}`, actor: req.user._id });
    await incident.save();
    await recordActivity({
      actor: req.user._id,
      action: "incident.assigned",
      targetType: "Incident",
      targetId: incident._id,
      summary: `Assigned incident "${incident.title}" to ${engineer.name}`,
      metadata: { assignedTo: engineer._id }
    });
    if (engineer.preferences?.notifications?.incidents !== false) {
      await Notification.create({
        user: engineer._id,
        title: "Incident assigned to you",
        message: `You are assigned to "${incident.title}" (${incident.severity}).`,
        type: "incident",
        link: "/incidents"
      });
    }
    success(res, incident, "Incident assigned");
  } catch (error) {
    next(error);
  }
}

export async function updateIncidentStatus(req, res, next) {
  try {
    const incident = await findManageableIncident(req, res);
    if (!incident) return;
    if (!canTransitionIncident(incident.status, req.body.status)) {
      return res.status(409).json({
        success: false,
        code: "INVALID_STATUS_TRANSITION",
        message: `Cannot move incident from ${incident.status} to ${req.body.status}`
      });
    }
    const previousStatus = incident.status;
    incident.status = req.body.status;
    incident.timeline.push({
      type: "status",
      message: `Status changed from ${previousStatus} to ${incident.status}`,
      actor: req.user._id
    });
    await incident.save();
    await recordActivity({
      actor: req.user._id,
      action: "incident.updated",
      targetType: "Incident",
      targetId: incident._id,
      summary: `Changed incident "${incident.title}" to ${incident.status}`,
      metadata: { previousStatus, status: incident.status }
    });
    success(res, incident, "Incident status updated");
  } catch (error) {
    next(error);
  }
}

export async function addIncidentNote(req, res, next) {
  try {
    const incident = await findManageableIncident(req, res);
    if (!incident) return;
    incident.timeline.push({ type: "note", message: req.body.note, actor: req.user._id });
    await incident.save();
    await recordActivity({
      actor: req.user._id,
      action: "incident.note",
      targetType: "Incident",
      targetId: incident._id,
      summary: `Added an investigation note to "${incident.title}"`
    });
    success(res, incident, "Investigation note added");
  } catch (error) {
    next(error);
  }
}

export async function resolveIncident(req, res, next) {
  try {
    const incident = await findManageableIncident(req, res);
    if (!incident) return;
    if (incident.status === "Resolved") {
      return res.status(409).json({ success: false, code: "ALREADY_RESOLVED", message: "Incident is already resolved" });
    }
    const previousStatus = incident.status;
    incident.status = "Resolved";
    incident.resolution = req.body.resolution;
    incident.resolvedAt = new Date();
    incident.resolvedBy = req.user._id;
    incident.timeline.push({ type: "resolution", message: req.body.resolution, actor: req.user._id });
    await incident.save();
    await recordActivity({
      actor: req.user._id,
      action: "incident.resolved",
      targetType: "Incident",
      targetId: incident._id,
      summary: `Resolved incident "${incident.title}"`,
      metadata: { previousStatus, resolution: incident.resolution }
    });
    success(res, incident, "Incident resolved");
  } catch (error) {
    next(error);
  }
}
