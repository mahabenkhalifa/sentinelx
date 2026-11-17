import { Router } from "express";
import { Alert } from "../models/Alert.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";

export const alertsRouter = Router();

alertsRouter.use(requireAuth);

alertsRouter.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const { status, severity, limit = "50" } = req.query;
    
    const filter: any = { userId: req.user!.id };
    if (status) filter.status = status;
    if (severity) filter.severity = severity;

    const alerts = await Alert.find(filter)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit as string, 10))
      .lean();

    // ✅ FIX: Map _id to id so Angular can track it
    const mappedAlerts = alerts.map((a: any) => ({
      ...a,
      id: a._id.toString(),
      _id: undefined // Optional: remove _id to keep the payload clean
    }));

    res.json({ alerts: mappedAlerts });
  } catch (e) {
    next(e);
  }
});
alertsRouter.patch("/:id", async (req: AuthedRequest, res, next) => {
  try {
    const { status } = req.body; 
    
    // Updated to match the frontend's UI options
    if (!["OPEN", "ACKNOWLEDGED", "CLOSED"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.id },
      { status },
      { new: true }
    );

    if (!alert) return res.status(404).json({ error: "Alert not found" });

    res.json({ alert });
  } catch (e) {
    next(e);
  }
});