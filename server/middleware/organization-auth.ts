import type { Request, Response, NextFunction } from "express";
import { storage } from "../storage";
import type { Organization, OrganizationMember } from "@shared/schema";

/**
 * Extended Request interface with organization context
 */
export interface OrganizationRequest extends Request {
  user: any;
  organization?: Organization;
  organizationMember?: OrganizationMember;
}

/**
 * Middleware that ensures the current user is an admin of an organization.
 * 
 * Checks if the user has an organizationId, fetches the organization and member,
 * and verifies the member role is 'admin'. If all checks pass, attaches the
 * organization and organizationMember to the request object.
 * 
 * @returns 403 Forbidden if user is not an organization admin
 * 
 * @example
 * app.post("/api/organizations/:id/members/invite", 
 *   isAuthenticated, 
 *   requireOrganizationAdmin, 
 *   async (req: OrganizationRequest, res) => {
 *     // req.organization and req.organizationMember are available
 *   }
 * );
 */
export async function requireOrganizationAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = (req as any).user.claims.sub;
    const user = await storage.getUser(userId);

    if (!user) {
      res.status(403).json({ error: "User not found" });
      return;
    }

    if (!user.organizationId) {
      res.status(403).json({ error: "User is not part of an organization" });
      return;
    }

    const organization = await storage.getOrganization(user.organizationId);
    if (!organization) {
      res.status(403).json({ error: "Organization not found" });
      return;
    }

    const organizationMember = await storage.getOrganizationMemberByUserId(
      user.organizationId,
      userId
    );

    if (!organizationMember) {
      res.status(403).json({ error: "Organization member not found" });
      return;
    }

    if (organizationMember.role !== "admin") {
      res.status(403).json({ error: "Admin access required" });
      return;
    }

    // Attach organization context to request
    (req as any).organization = organization;
    (req as any).organizationMember = organizationMember;

    next();
  } catch (error) {
    console.error("[requireOrganizationAdmin] Error:", error);
    res.status(500).json({ error: "Failed to verify organization admin access" });
  }
}

/**
 * Middleware that ensures the current user is a member of an organization (admin or regular).
 * 
 * Checks if the user has an organizationId, fetches the organization and member,
 * and verifies the member status is 'active'. If all checks pass, attaches the
 * organization and organizationMember to the request object.
 * 
 * @returns 403 Forbidden if user is not an active organization member
 * 
 * @example
 * app.get("/api/organizations/team", 
 *   isAuthenticated, 
 *   requireOrganizationMember, 
 *   async (req: OrganizationRequest, res) => {
 *     // req.organization and req.organizationMember are available
 *   }
 * );
 */
export async function requireOrganizationMember(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = (req as any).user.claims.sub;
    const user = await storage.getUser(userId);

    if (!user) {
      res.status(403).json({ error: "User not found" });
      return;
    }

    if (!user.organizationId) {
      res.status(403).json({ error: "User is not part of an organization" });
      return;
    }

    const organization = await storage.getOrganization(user.organizationId);
    if (!organization) {
      res.status(403).json({ error: "Organization not found" });
      return;
    }

    const organizationMember = await storage.getOrganizationMemberByUserId(
      user.organizationId,
      userId
    );

    if (!organizationMember) {
      res.status(403).json({ error: "Organization member not found" });
      return;
    }

    if (organizationMember.status !== "active") {
      res.status(403).json({ error: "Active membership required" });
      return;
    }

    // Attach organization context to request
    (req as any).organization = organization;
    (req as any).organizationMember = organizationMember;

    next();
  } catch (error) {
    console.error("[requireOrganizationMember] Error:", error);
    res.status(500).json({ error: "Failed to verify organization member access" });
  }
}

/**
 * Optional middleware that loads organization context if the user has one.
 * 
 * If the user has an organizationId, fetches and attaches the organization and member
 * to the request object. If the user is not part of an organization, continues without
 * error. This is useful for routes that work with or without organization context.
 * 
 * @example
 * app.get("/api/dashboard", 
 *   isAuthenticated, 
 *   getOrganizationContext, 
 *   async (req: OrganizationRequest, res) => {
 *     // req.organization and req.organizationMember may or may not be available
 *     if (req.organization) {
 *       // Handle organization-specific logic
 *     }
 *   }
 * );
 */
export async function getOrganizationContext(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = (req as any).user.claims.sub;
    const user = await storage.getUser(userId);

    if (!user || !user.organizationId) {
      // User is not part of an organization, continue without error
      next();
      return;
    }

    const organization = await storage.getOrganization(user.organizationId);
    const organizationMember = await storage.getOrganizationMemberByUserId(
      user.organizationId,
      userId
    );

    if (organization && organizationMember) {
      (req as any).organization = organization;
      (req as any).organizationMember = organizationMember;
    }

    next();
  } catch (error) {
    console.error("[getOrganizationContext] Error:", error);
    // Continue without error even if there's an issue fetching org context
    next();
  }
}
