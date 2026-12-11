import bcrypt from "bcryptjs";
import User from "../models/User.js";
import SystemSetting from "../models/SystemSetting.js";
import { recordActivity } from "../services/activityService.js";
import { success } from "../utils/apiResponse.js";

const CONFIG_KEYS = ["defaultEnvironment", "incidentAutoAssignEnabled", "cpuAlertThreshold", "memoryAlertThreshold"];

export function getProfile(req, res) {
  success(res, req.user.toSafeObject(), "Profile");
}

export async function updateProfile(req, res, next) {
  try {
    if (req.body.name !== undefined) req.user.name = req.body.name;
    if (req.body.avatarUrl !== undefined) req.user.avatarUrl = req.body.avatarUrl || null;
    await req.user.save();
    await recordActivity({
      actor: req.user._id,
      action: "settings.updated",
      targetType: "User",
      targetId: req.user._id,
      summary: "Updated profile information"
    });
    success(res, req.user.toSafeObject(), "Profile updated");
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!(await user.comparePassword(req.body.currentPassword))) {
      return res.status(400).json({ success: false, code: "INVALID_CURRENT_PASSWORD", message: "Current password is incorrect" });
    }
    user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
    user.tokenVersion += 1;
    await user.save();
    await recordActivity({
      actor: user._id,
      action: "settings.updated",
      targetType: "User",
      targetId: user._id,
      summary: "Changed account password"
    });
    success(res, null, "Password changed. Sign in again with your new password.");
  } catch (error) {
    next(error);
  }
}

export async function getPreferences(req, res) {
  success(res, req.user.preferences, "Preferences");
}

export async function updatePreferences(req, res, next) {
  try {
    if (req.body.theme !== undefined) req.user.preferences.theme = req.body.theme;
    if (req.body.notifications) {
      for (const key of ["incidents", "system", "email"]) {
        if (req.body.notifications[key] !== undefined) req.user.preferences.notifications[key] = req.body.notifications[key];
      }
    }
    await req.user.save();
    await recordActivity({
      actor: req.user._id,
      action: "settings.updated",
      targetType: "User",
      targetId: req.user._id,
      summary: "Updated notification or theme preferences"
    });
    success(res, req.user.preferences, "Preferences updated");
  } catch (error) {
    next(error);
  }
}

export async function getConfiguration(req, res, next) {
  try {
    const settings = await SystemSetting.find({ key: { $in: CONFIG_KEYS } }).lean();
    const configuration = Object.fromEntries(settings.map((setting) => [setting.key, setting.value]));
    success(res, {
      defaultEnvironment: configuration.defaultEnvironment || "Development",
      incidentAutoAssignEnabled: configuration.incidentAutoAssignEnabled ?? false,
      cpuAlertThreshold: configuration.cpuAlertThreshold ?? 85,
      memoryAlertThreshold: configuration.memoryAlertThreshold ?? 85
    }, "Workspace configuration");
  } catch (error) {
    next(error);
  }
}

export async function updateConfiguration(req, res, next) {
  try {
    const updates = Object.entries(req.body);
    for (const [key, value] of updates) {
      await SystemSetting.findOneAndUpdate(
        { key },
        { $set: { value, updatedBy: req.user._id } },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );
    }
    await recordActivity({
      actor: req.user._id,
      action: "settings.updated",
      targetType: "SystemSetting",
      targetId: null,
      summary: "Updated workspace configuration",
      metadata: { keys: updates.map(([key]) => key) }
    });
    await getConfiguration(req, res, next);
  } catch (error) {
    next(error);
  }
}
