import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { requireTrustedOrigin } from "../middleware/auth.js";
import { resolveTenant } from "../middleware/tenant.js";
import { User } from "../models/User.js";

export const authRouter = Router({ mergeParams: true });
authRouter.use(resolveTenant);

const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(128) });

authRouter.post("/login", rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false, message: { error: { code: "LOGIN_RATE_LIMIT", message: "Too many sign-in attempts. Try again in 15 minutes." } } }), requireTrustedOrigin, asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Enter a valid email and password." } }); return; }
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) { res.status(503).json({ error: { code: "AUTH_NOT_CONFIGURED", message: "Authentication is not configured by the platform operator." } }); return; }

  const user = await User.findOne({ tenantId: req.tenant!.id, email: parsed.data.email.toLowerCase(), isActive: true }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Email or password is incorrect." } });
    return;
  }

  const token = jwt.sign({ tenantId: String(user.tenantId), role: user.role }, secret, { subject: String(user._id), expiresIn: "8h", issuer: "medical-store-platform" });
  res.cookie("pharmacy_session", token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 8 * 60 * 60 * 1000
  });
  user.lastLoginAt = new Date();
  await user.save();
  res.json({ data: { name: user.name, email: user.email, role: user.role } });
}));

authRouter.post("/logout", requireTrustedOrigin, (_req, res) => {
  res.clearCookie("pharmacy_session", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
  res.status(204).end();
});
