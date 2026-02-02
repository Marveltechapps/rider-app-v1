import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./authenticate.js";
import { Rider } from "../models/Rider.js";

export type Role = "rider" | "admin" | "dispatcher" | "support";

/**
 * Middleware to check if user has required role
 */
export const requireRole = (...allowedRoles: Role[]) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    try {
      const rider = await Rider.findOne({ riderId: req.user.id });
      if (!rider) {
        res.status(404).json({ error: "Rider not found" });
        return;
      }

      const userRole = rider.role || "rider";

      if (!allowedRoles.includes(userRole as Role)) {
        res.status(403).json({
          error: "Access denied",
          message: `This endpoint requires one of the following roles: ${allowedRoles.join(", ")}`,
        });
        return;
      }

      // Attach role to request for use in handlers
      if (req.user) {
        req.user.role = userRole as Role;
      }
      next();
    } catch (error) {
      console.error("[RBAC] Error checking role:", error);
      res.status(500).json({ error: "Failed to verify permissions" });
      return;
    }
  };
};

/**
 * Middleware to check if user has any of the required permissions
 */
export const requirePermission = (...permissions: string[]) => {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    try {
      const rider = await Rider.findOne({ riderId: req.user.id });
      if (!rider) {
        res.status(404).json({ error: "Rider not found" });
        return;
      }

      const userRole = rider.role || "rider";

      // Define role-based permissions
      const rolePermissions: Record<Role, string[]> = {
        rider: ["view_own_orders", "update_own_orders", "view_own_earnings"],
        dispatcher: [
          "view_orders",
          "assign_orders",
          "view_riders",
          "view_analytics",
        ],
        support: [
          "view_orders",
          "view_riders",
          "view_incidents",
          "resolve_incidents",
        ],
        admin: [
          "view_orders",
          "assign_orders",
          "view_riders",
          "manage_riders",
          "view_analytics",
          "manage_settings",
          "view_incidents",
          "resolve_incidents",
        ],
      };

      const userPermissions = rolePermissions[userRole as Role] || [];

      const hasPermission = permissions.some((permission) =>
        userPermissions.includes(permission)
      );

      if (!hasPermission) {
        res.status(403).json({
          error: "Access denied",
          message: `This endpoint requires one of the following permissions: ${permissions.join(", ")}`,
        });
        return;
      }

      next();
    } catch (error) {
      console.error("[RBAC] Error checking permission:", error);
      res.status(500).json({ error: "Failed to verify permissions" });
      return;
    }
  };
};

