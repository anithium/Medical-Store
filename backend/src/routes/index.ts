import { Router } from "express";
import { publicRouter } from "./public.js";
import { authRouter } from "./auth.js";
import { adminRouter } from "./admin.js";

export const apiRouter = Router();
apiRouter.use("/auth/:slug", authRouter);
apiRouter.use("/public/:slug", publicRouter);
apiRouter.use("/admin/:slug", adminRouter);
