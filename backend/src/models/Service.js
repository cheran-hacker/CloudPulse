import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  slug: { type: String, required: true, trim: true, lowercase: true },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  dependencies: [{ type: mongoose.Schema.Types.ObjectId, ref: "Service" }],
  environments: [{ type: String, enum: ["Development", "Testing", "Staging", "Production"] }],
  status: {
    type: String,
    enum: ["Operational", "Degraded", "Critical", "Maintenance", "Unknown"],
    default: "Unknown",
    index: true
  },
  healthHistory: [{
    status: { type: String, enum: ["Operational", "Degraded", "Critical", "Maintenance", "Unknown"], required: true },
    changedAt: { type: Date, required: true, default: Date.now },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  }],
  isDemo: { type: Boolean, default: false }
}, { timestamps: true });

serviceSchema.index({ slug: 1 }, { unique: true });
serviceSchema.index({ name: "text", description: "text" });
serviceSchema.index({ "healthHistory.changedAt": -1 });

export default mongoose.model("Service", serviceSchema);
