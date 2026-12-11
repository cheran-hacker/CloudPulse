import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  action: {
    type: String,
    required: true,
    enum: [
      "login", "resource.created", "resource.updated", "resource.deleted",
      "service.created", "service.updated", "service.deleted",
      "incident.created", "incident.assigned", "incident.updated", "incident.note", "incident.resolved",
      "team.updated", "settings.updated"
    ],
    index: true
  },
  targetType: { type: String, enum: ["User", "Infrastructure", "Service", "Incident", "Team", "SystemSetting"], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
  summary: { type: String, required: true, trim: true, maxlength: 500 },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  isDemo: { type: Boolean, default: false }
}, { timestamps: true });

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ action: 1, createdAt: -1 });

export default mongoose.model("ActivityLog", activityLogSchema);
