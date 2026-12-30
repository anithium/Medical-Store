import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

type TokenPayload = { sub: string; tenantId: string; role: "owner" | "manager" | "staff" | "platform_admin" };
declare global {
  namespace Express {
    interface Request { authUser?: TokenPayload; }
  }
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const token = req.cookies?.pharmacy_session as string | undefined;
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) { res.status(401).json({ error: { code: "UNAUTHENTICATED", message: "Please sign in." } }); return; }
  try {
    req.authUser = jwt.verify(token, secret) as TokenPayload;
    next();
  } catch {
    res.status(401).json({ error: { code: "SESSION_EXPIRED", message: "Your session has expired. Please sign in again." } });
  }
};

export const requireRole = (...roles: TokenPayload["role"][]): RequestHandler => (req, res, next) => {
  if (!req.authUser || !roles.includes(req.authUser.role)) {
    res.status(403).json({ error: { code: "FORBIDDEN", message: "You do not have permission to perform this action." } });
    return;
  }
  next();
};
