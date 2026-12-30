import { Router } from "express";
import { publicRouter } from "./public.js";

export const apiRouter = Router();
apiRouter.use("/public/:slug", publicRouter);
