import ContactMessage from "../models/ContactMessage.js";
import { success } from "../utils/apiResponse.js";

export async function submitContactMessage(req, res, next) {
  try {
    const entry = await ContactMessage.create({
      name: req.body.name,
      email: req.body.email,
      company: req.body.company || "",
      topic: req.body.topic || "General Inquiry",
      message: req.body.message
    });
    success(res, { id: entry._id, createdAt: entry.createdAt }, "Message received. Our team will review your inquiry.", 201);
  } catch (error) {
    next(error);
  }
}
