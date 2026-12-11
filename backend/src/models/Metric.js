import mongoose from "mongoose";

const metricSchema = new mongoose.Schema({
  resource: { type: mongoose.Schema.Types.ObjectId, ref: "Infrastructure", default: null, index: true },
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", default: null, index: true },
  name: {
    type: String,
    required: true,
    enum: ["cpu", "memory", "disk", "network_in", "network_out", "response_time", "error_rate", "uptime"],
    index: true
  },
  value: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true, trim: true, maxlength: 20 },
  recordedAt: { type: Date, required: true, default: Date.now, index: true },
  isSimulated: { type: Boolean, required: true, default: true }
}, { timestamps: true });

metricSchema.pre("validate", function requireMetricTarget() {
  if (!this.resource && !this.service) {
    this.invalidate("resource", "A metric must be associated with an infrastructure resource or service");
  }
});

metricSchema.index({ name: 1, recordedAt: -1 });
metricSchema.index({ resource: 1, name: 1, recordedAt: -1 });
metricSchema.index({ service: 1, name: 1, recordedAt: -1 });

export default mongoose.model("Metric", metricSchema);
