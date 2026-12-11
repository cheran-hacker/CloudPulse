import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import User from "../models/User.js";
import { success } from "../utils/apiResponse.js";
import { recordActivity } from "../services/activityService.js";

function createToken(user) {
  return jwt.sign({ sub: user.id, ver: user.tokenVersion }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export async function login(req, res, next) {
  try {
    const user = await User.findOne({ email: req.body.email }).select("+passwordHash");
    if (!user || !(await user.comparePassword(req.body.password))) {
      return res.status(401).json({ success: false, code: "INVALID_CREDENTIALS", message: "Email or password is incorrect" });
    }
    if (user.status !== "Active") {
      return res.status(403).json({ success: false, code: "ACCOUNT_INACTIVE", message: "This account is not active" });
    }

    user.lastLoginAt = new Date();
    await user.save();
    await recordActivity({
      actor: user._id,
      action: "login",
      targetType: "User",
      targetId: user._id,
      summary: `${user.name} signed in`
    });
    success(res, { token: createToken(user), user: user.toSafeObject() }, "Signed in successfully");
  } catch (error) {
    next(error);
  }
}

export async function registerDemo(req, res, next) {
  if (env.nodeEnv === "production") {
    return res.status(404).json({ success: false, code: "NOT_FOUND", message: "Route not found" });
  }

  try {
    const existing = await User.findOne({ email: req.body.email });
    if (existing) {
      return res.status(409).json({ success: false, code: "EMAIL_EXISTS", message: "A user with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      passwordHash,
      role: "Viewer",
      isDemo: true
    });
    success(res, { token: createToken(user), user: user.toSafeObject() }, "Demo account created", 201);
  } catch (error) {
    next(error);
  }
}

export function getMe(req, res) {
  success(res, { user: req.user.toSafeObject() }, "Current session");
}
