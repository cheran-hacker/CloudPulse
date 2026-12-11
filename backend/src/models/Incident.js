import mongoose from "mongoose";

const timelineEntrySchema = new mongoose.Schema({
  type: { type: String, enum: ["created", "status", "assignment", "note", "resolution"], required: true },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 5000, default: "" },
  severity: { type: String, enum: ["Critical", "High", "Medium", "Low"], required: true, index: true },
  status: { type: String, enum: ["Open", "Investigating", "Identified", "Monitoring", "Resolved"], default: "Open", index: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", default: null, index: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  resolution: { type: String, trim: true, maxlength: 5000, default: "" },
  resolvedAt: { type: Date, default: null },
  timeline: { type: [timelineEntrySchema], default: [] },
  isDemo: { type: Boolean, default: false }
}, { timestamps: true });

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ title: "text", description: "text" });

export default mongoose.model("Incident", incidentSchema);
