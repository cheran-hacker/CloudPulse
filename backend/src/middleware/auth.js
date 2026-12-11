import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import User from "../models/User.js";

export async function authenticate(req, res, next) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, code: "UNAUTHENTICATED", message: "Authentication required" });
  }

  let payload;
  try {
    payload = jwt.verify(authorization.slice(7), env.jwtSecret);
  } catch {
    return res.status(401).json({ success: false, code: "INVALID_TOKEN", message: "Your session is invalid or has expired" });
  }

  const user = await User.findById(payload.sub);
  if (!user || user.status !== "Active" || payload.ver !== user.tokenVersion) {
    return res.status(401).json({ success: false, code: "UNAUTHENTICATED", message: "User account is not active" });
  }
  req.user = user;
  next();
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, code: "FORBIDDEN", message: "You do not have permission to perform this action" });
    }
    next();
  };
}
