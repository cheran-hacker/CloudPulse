import mongoose from "mongoose";

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 500, default: "" },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["Admin", "Engineer", "Viewer"], required: true }
  }],
  isDemo: { type: Boolean, default: false }
}, { timestamps: true });

teamSchema.index({ name: 1 }, { unique: true });
teamSchema.index({ "members.user": 1 });

export default mongoose.model("Team", teamSchema);
