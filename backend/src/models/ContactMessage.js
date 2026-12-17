import mongoose from "mongoose";

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 160 },
  company: { type: String, trim: true, maxlength: 160, default: "" },
  topic: {
    type: String,
    enum: ["General Inquiry", "Architecture & Demo", "Security & RBAC", "Enterprise Support"],
    default: "General Inquiry"
  },
  message: { type: String, required: true, trim: true, maxlength: 4000 }
}, { timestamps: true });

export default mongoose.model("ContactMessage", contactMessageSchema);
