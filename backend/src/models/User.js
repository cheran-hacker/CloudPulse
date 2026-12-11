import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["Admin", "Engineer", "Viewer"], default: "Viewer", index: true },
  status: { type: String, enum: ["Active", "Invited", "Suspended"], default: "Active" },
  avatarUrl: { type: String, default: null },
  tokenVersion: { type: Number, default: 0 },
  preferences: {
    theme: { type: String, enum: ["dark", "light"], default: "dark" },
    notifications: {
      incidents: { type: Boolean, default: true },
      system: { type: Boolean, default: true },
      email: { type: Boolean, default: false }
    }
  },
  lastLoginAt: { type: Date, default: null },
  isDemo: { type: Boolean, default: false }
}, { timestamps: true });

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    status: this.status,
    avatarUrl: this.avatarUrl,
    preferences: this.preferences,
    isDemo: this.isDemo
  };
};

export default mongoose.model("User", userSchema);
