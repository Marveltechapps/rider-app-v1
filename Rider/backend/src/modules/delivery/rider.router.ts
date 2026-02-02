import { Router } from "express";
import { z } from "zod";
import * as riderService from "./rider.service.js";
import { authenticate, AuthenticatedRequest } from "../../middleware/authenticate.js";

const createRiderSchema = z.object({
  name: z.string().min(2),
  phoneNumber: z.string().regex(/^\+?[1-9]\d{9,14}$/),
  email: z.string().email().optional(),
  vehicleType: z.enum(["bike", "scooter", "bicycle"]),
});

const updateLocationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

const startShiftSchema = z.object({
  warehouseCode: z.string().min(3),
});

const setAvailabilitySchema = z.object({
  availability: z.enum(["available", "busy", "offline"]),
});

export const riderRouter = Router();

// Create new rider (onboarding)
riderRouter.post("/riders", async (req, res) => {
  const parseResult = createRiderSchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  try {
    const { rider, isNew } = await riderService.createRider(parseResult.data);
    res.status(isNew ? 201 : 200).json({ rider, isNew });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(400).json({ error: "Unable to create rider" });
    }
  }
});

// Get rider by ID
riderRouter.get("/riders/:riderId", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    const rider = await riderService.getRiderById(req.params.riderId);

    if (!rider) {
      res.status(404).json({ error: "Rider not found" });
      return;
    }

    // Allow access if the riderId matches the authenticated user's ID
    // The token's sub field contains the riderId
    if (req.params.riderId !== req.user.id) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    res.json({ rider });
  } catch (error) {
    console.error("Error fetching rider:", error);
    res.status(500).json({ error: "Failed to fetch rider" });
  }
});

// Update rider location
riderRouter.post("/riders/:riderId/location", authenticate, async (req: AuthenticatedRequest, res) => {
  const parseResult = updateLocationSchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  if (!req.user || req.params.riderId !== req.user.id) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  try {
    const rider = await riderService.updateRiderLocation({
      riderId: req.params.riderId,
      lat: parseResult.data.lat,
      lng: parseResult.data.lng,
    });

    if (!rider) {
      res.status(404).json({ error: "Rider not found" });
      return;
    }

    res.json({ rider });
  } catch (error) {
    res.status(500).json({ error: "Failed to update location" });
    return;
  }
});

// Start shift
riderRouter.post("/riders/:riderId/shift/start", authenticate, async (req: AuthenticatedRequest, res) => {
  const parseResult = startShiftSchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  if (!req.user || req.params.riderId !== req.user.id) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  try {
    const rider = await riderService.startShift(
      req.params.riderId,
      parseResult.data.warehouseCode
    );

    if (!rider) {
      res.status(404).json({ error: "Rider not found or not approved" });
      return;
    }

    res.json({ rider });
  } catch (error) {
    res.status(500).json({ error: "Failed to start shift" });
    return;
  }
});

// End shift
riderRouter.post("/riders/:riderId/shift/end", authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user || req.params.riderId !== req.user.id) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  try {
    const rider = await riderService.endShift(req.params.riderId);

    if (!rider) {
      res.status(404).json({ error: "Rider not found" });
      return;
    }

    res.json({ rider });
  } catch (error) {
    res.status(500).json({ error: "Failed to end shift" });
  }
});

// Set availability
riderRouter.post("/riders/:riderId/availability", authenticate, async (req: AuthenticatedRequest, res) => {
  const parseResult = setAvailabilitySchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  if (!req.user || req.params.riderId !== req.user.id) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  try {
    const rider = await riderService.setAvailability(
      req.params.riderId,
      parseResult.data.availability
    );

    if (!rider) {
      res.status(404).json({ error: "Rider not found" });
      return;
    }

    res.json({ rider });
  } catch (error) {
    res.status(500).json({ error: "Failed to update availability" });
  }
});

// Get rider stats
riderRouter.get("/riders/:riderId/stats", authenticate, async (req: AuthenticatedRequest, res) => {
  if (!req.user || req.params.riderId !== req.user.id) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  try {
    const stats = await riderService.getRiderStats(req.params.riderId);
    res.json({ stats });
  } catch (error) {
    if (error instanceof Error) {
      res.status(404).json({ error: error.message });
      return;
    } else {
      res.status(500).json({ error: "Failed to fetch stats" });
      return;
    }
  }
});

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  vehicle: z
    .object({
      registrationNumber: z.string().optional(),
      model: z.string().optional(),
    })
    .optional(),
  bankDetails: z
    .object({
      accountNumber: z.string().optional(),
      ifscCode: z.string().optional(),
      accountHolderName: z.string().optional(),
    })
    .optional(),
});

riderRouter.patch("/riders/:riderId", authenticate, async (req: AuthenticatedRequest, res) => {
  const parseResult = updateProfileSchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  if (!req.user || req.params.riderId !== req.user.id) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  try {
    const rider = await riderService.updateRiderProfile(req.params.riderId, parseResult.data);

    if (!rider) {
      res.status(404).json({ error: "Rider not found" });
      return;
    }

    res.json({ rider });
  } catch (error) {
    console.error("Failed to update rider profile:", error);
    res.status(500).json({ error: "Failed to update rider profile" });
  }
});

const uploadDocumentSchema = z.object({
  type: z.enum(["drivingLicense", "vehicleRC", "aadhar"]),
  url: z.string().url(),
});

riderRouter.post("/riders/:riderId/documents", authenticate, async (req: AuthenticatedRequest, res) => {
  const parseResult = uploadDocumentSchema.safeParse(req.body);

  if (!parseResult.success) {
    res.status(400).json({ error: parseResult.error.flatten() });
    return;
  }

  if (!req.user || req.params.riderId !== req.user.id) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  try {
    const rider = await riderService.uploadDocument(
      req.params.riderId,
      parseResult.data.type,
      parseResult.data.url
    );

    if (!rider) {
      res.status(404).json({ error: "Rider not found" });
      return;
    }

    res.json({ rider });
  } catch (error) {
    console.error("Failed to upload document:", error);
    res.status(500).json({ error: "Failed to upload document" });
  }
});
