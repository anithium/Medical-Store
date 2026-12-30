import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";

type TokenPayload = { sub: string; tenantId: string; role: "owner" | "manager" | "staff" | "platform_admin" };
declare global {
  namespace Express {
    interface Request { authUser?: TokenPayload; }
  }
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  const token = req.cookies?.pharmacy_session as string | undefined;
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) { res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Please sign in." } }); return; }
  let payload: TokenPayload;
  try {
    payload = jwt.verify(token, secret, { issuer: "medical-store-platform" }) as TokenPayload;
  } catch {
    res.status(401).json({ error: { code: "SESSION_EXPIRED", message: "Your session has expired. Please sign in again." } });
    return;
  }
  try {
    const user = await User.findOne({ _id: payload.sub, tenantId: payload.tenantId, isActive: true }).select("role").lean() as { role: TokenPayload["role"] } | null;
    if (!user) {
      res.clearCookie("pharmacy_session", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/" });
      res.status(401).json({ error: { code: "ACCOUNT_DISABLED", message: "This account is disabled. Contact the pharmacy owner." } });
      return;
    }
    req.authUser = { ...payload, role: user.role };
    next();
  } catch (error) { next(error); }
};

export const requireRole = (...roles: TokenPayload["role"][]): RequestHandler => (req, res, next) => {
  if (!req.authUser || !roles.includes(req.authUser.role)) {
    res.status(403).json({ error: { code: "FORBIDDEN", message: "You do not have permission to perform this action." } });
    return;
  }
  next();
};


/**
 * Require the configured frontend Origin for every cookie-authenticated mutation.
 * Browser mutations send Origin; requests without it are rejected rather than
 * treated as trusted. Non-browser integrations should use a separate auth flow.
 */
export const requireTrustedOrigin: RequestHandler = (req, res, next) => {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) { next(); return; }
  const configured = process.env.FRONTEND_URL ?? "http://localhost:3000";
  let trustedOrigin: string;
  try { trustedOrigin = new URL(configured).origin; }
  catch { res.status(500).json({ error: { code: "SERVER_CONFIG", message: "Frontend origin is misconfigured." } }); return; }
  const origin = req.get("origin");
  if (!origin || origin !== trustedOrigin) {
    res.status(403).json({ error: { code: "UNTRUSTED_ORIGIN", message: "A trusted frontend Origin is required for this action." } });
    return;
  }
  next();
};
