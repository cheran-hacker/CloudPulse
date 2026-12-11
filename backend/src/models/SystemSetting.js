import mongoose from "mongoose";

const systemSettingSchema = new mongoose.Schema({
  key: { type: String, required: true, trim: true, unique: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  isDemo: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model("SystemSetting", systemSettingSchema);
