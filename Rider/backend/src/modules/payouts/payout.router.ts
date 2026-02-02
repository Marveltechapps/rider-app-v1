import { Router } from "express";
import { z } from "zod";
import * as payoutService from "./payout.service.js";
import { authenticate, AuthenticatedRequest } from "../../middleware/authenticate.js";

const router = Router();

const createPayoutSchema = z.object({
  periodStart: z.string().transform((str) => new Date(str)),
  periodEnd: z.string().transform((str) => new Date(str)),
  method: z.enum(["bank_transfer", "upi", "wallet"]),
  accountDetails: z.object({
    accountNumber: z.string().optional(),
    ifscCode: z.string().optional(),
    upiId: z.string().optional(),
    walletId: z.string().optional(),
    bankName: z.string().optional(),
    accountHolderName: z.string().optional(),
  }),
});

router.post("/request", authenticate, async (req: AuthenticatedRequest, res) => {
  const parseResult = createPayoutSchema.safeParse(req.body);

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

    const payout = await payoutService.createPayoutRequest({
      riderId,
      riderPhoneNumber,
      ...parseResult.data,
    });

    res.status(201).json({ payout });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: "Failed to create payout request" });
    }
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

    const payouts = await payoutService.getRiderPayouts(riderId, limit);

    res.json({ payouts });
  } catch (error) {
    console.error("Failed to get payouts:", error);
    res.status(500).json({ error: "Failed to get payouts" });
  }
});

router.get("/statement", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const riderId = req.user.id;
    const startDate = new Date(req.query.startDate as string);
    const endDate = new Date(req.query.endDate as string);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      res.status(400).json({ error: "Invalid date range" });
      return;
    }

    const statement = await payoutService.getPayoutStatement(riderId, startDate, endDate);

    res.json({ statement });
  } catch (error) {
    console.error("Failed to get payout statement:", error);
    res.status(500).json({ error: "Failed to get payout statement" });
  }
});

router.get("/:id", authenticate, async (req: AuthenticatedRequest, res) => {
  try {
    const payout = await payoutService.getPayoutById(req.params.id);

    if (!payout) {
      res.status(404).json({ error: "Payout not found" });
      return;
    }

    if (!req.user || payout.riderId !== req.user.id) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    res.json({ payout });
  } catch (error) {
    console.error("Failed to get payout:", error);
    res.status(500).json({ error: "Failed to get payout" });
  }
});

export const payoutRouter = router;

