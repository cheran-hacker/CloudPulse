import ActivityLog from "../models/ActivityLog.js";

export async function recordActivity({ actor, action, targetType, targetId, summary, metadata = {} }) {
  return ActivityLog.create({ actor, action, targetType, targetId, summary, metadata });
}
