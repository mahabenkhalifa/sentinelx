import { Router } from "express";
import {
  registerUser,
  loginUser,
  refreshTokens,
  logout,
} from "../services/auth.service.js";
import { validateBody } from "../middleware/validate.js";
import {
  registerSchema,
  loginSchema,
  refreshSchema,
} from "../schemas/auth.schema.js";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), async (req, res, next) => {
  try {
    const result = await registerUser({
      ...req.body,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });
    res.status(201).json(result);
  } catch (e) { next(e); }
});

authRouter.post("/login", validateBody(loginSchema), async (req, res, next) => {
  try {
    const result = await loginUser({
      ...req.body,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });
    res.json(result);
  } catch (e) { next(e); }
});

authRouter.post("/refresh", validateBody(refreshSchema), async (req, res, next) => {
  try {
    const result = await refreshTokens(req.body.refreshToken);
    res.json(result);
  } catch (e) { next(e); }
});

authRouter.post("/logout", validateBody(refreshSchema), async (req, res, next) => {
  try {
    await logout(req.body.refreshToken);
    res.status(204).end();
  } catch (e) { next(e); }
});