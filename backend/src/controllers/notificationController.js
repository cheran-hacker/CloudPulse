import Notification from "../models/Notification.js";
import { getPagination, paginationResult } from "../utils/listQuery.js";
import { success } from "../utils/apiResponse.js";

export async function listNotifications(req, res, next) {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = { user: req.user._id };
    const [items, total, unread] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Notification.countDocuments(filter),
      Notification.countDocuments({ ...filter, readAt: null })
    ]);
    success(res, { items, unread }, "Notifications", 200, paginationResult(page, limit, total));
  } catch (error) {
    next(error);
  }
}

export async function markNotificationRead(req, res, next) {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { readAt: new Date() } },
      { new: true }
    );
    if (!notification) return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Notification not found" });
    success(res, notification, "Notification marked as read");
  } catch (error) {
    next(error);
  }
}

export async function markAllNotificationsRead(req, res, next) {
  try {
    const result = await Notification.updateMany(
      { user: req.user._id, readAt: null },
      { $set: { readAt: new Date() } }
    );
    success(res, { updated: result.modifiedCount }, "Notifications marked as read");
  } catch (error) {
    next(error);
  }
}
