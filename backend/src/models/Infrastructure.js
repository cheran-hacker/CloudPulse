import mongoose from "mongoose";

const infrastructureSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 160 },
  resourceId: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: ["Virtual machine", "Container", "Database", "Storage", "Network", "Cloud service"]
  },
  provider: { type: String, trim: true, default: "Demo provider" },
  region: { type: String, trim: true, default: "unspecified" },
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", default: null, index: true },
  environment: { type: String, enum: ["Development", "Testing", "Staging", "Production"], required: true },
  status: { type: String, enum: ["Healthy", "Degraded", "Critical", "Maintenance", "Unknown"], default: "Unknown", index: true },
  utilization: {
    cpu: { type: Number, min: 0, max: 100, default: null },
    memory: { type: Number, min: 0, max: 100, default: null },
    storage: { type: Number, min: 0, max: 100, default: null }
  },
  tags: [{ type: String, trim: true, maxlength: 40 }],
  isDemo: { type: Boolean, default: false }
}, { timestamps: true });

infrastructureSchema.index({ resourceId: 1 }, { unique: true });
infrastructureSchema.index({ environment: 1, status: 1 });
infrastructureSchema.index({ name: "text", resourceId: "text" });

export default mongoose.model("Infrastructure", infrastructureSchema);
