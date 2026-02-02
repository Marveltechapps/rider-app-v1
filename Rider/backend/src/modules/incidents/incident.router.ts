import { Router } from "express";
import { z } from "zod";
import { authenticate, AuthenticatedRequest } from "../../middleware/authenticate.js";
import * as incidentService from "./incident.service.js";

const router = Router();

const createIncidentSchema = z.object({
  type: z.enum(["accident", "customer_issue", "vehicle_breakdown", "safety_concern", "other"]),
  description: z.string().min(10).max(2000),
  location: z
    .object({
      lat: z.number(),
      lng: z.number(),
      address: z.string().optional(),
    })
    .optional(),
  photos: z.array(z.string()).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
});

router.post("/", authenticate, async (req: AuthenticatedRequest, res) => {
  const parseResult = createIncidentSchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const riderId = req.user.id;
    const riderPhoneNumber = req.user.phoneNumber;

    const incident = await incidentService.createIncident({
      riderId,
      riderPhoneNumber,
      ...parseResult.data,
    });

    res.status(201).json({ incident });
  } catch (error) {
    console.error("Failed to create incident:", error);
    res.status(500).json({ error: "Failed to create incident" });
  }
});

router.get("/", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const riderId = req.user.id;
    const limit = parseInt(req.query.limit as string) || 20;

    const incidents = await incidentService.getRiderIncidents(riderId, limit);

    res.json({ incidents });
  } catch (error) {
    console.error("Failed to get incidents:", error);
    res.status(500).json({ error: "Failed to get incidents" });
  }
});

router.get("/:id", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const incident = await incidentService.getIncidentById(req.params.id);

    if (!incident) {
      res.status(404).json({ error: "Incident not found" });
      return;
    }

    if (!req.user || incident.riderId !== req.user.id) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    res.json({ incident });
  } catch (error) {
    console.error("Failed to get incident:", error);
    res.status(500).json({ error: "Failed to get incident" });
  }
});

export const incidentRouter = router;

