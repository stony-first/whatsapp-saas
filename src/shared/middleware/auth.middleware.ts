import type { IncomingMessage } from "node:http";
import { env } from "../../config/env.js";
import type { TenantContext, TenantRequest } from "../types/global.types.js";

function normalizeHeaderValue(value: string | string[] | undefined): string {
  if (!value) {
    return "";
  }
  return Array.isArray(value) ? value[0]?.trim() || "" : value.trim();
}

function extractFromJwt(req: IncomingMessage): TenantContext | null {
  const auth = normalizeHeaderValue(req.headers.authorization);
  if (!auth || !auth.toLowerCase().startsWith("bearer ")) {
    return null;
  }
  const token = auth.slice(7).trim();
  if (!token) {
    return null;
  }
  try {
    // Lazy import to avoid hard dependency during sandbox runs
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const jwt = require("jsonwebtoken") as { verify: (t: string, k: string) => any };
    const payload = jwt.verify(token, env.jwtSecret) as { companyId?: string; userId?: string };
    if (!payload.companyId) {
      return null;
    }
    return { companyId: payload.companyId, userId: payload.userId };
  } catch {
    return null;
  }
}

export function extractTenantContext(req: IncomingMessage): TenantContext | null {
  // 1) Try JWT (recommended)
  const fromJwt = extractFromJwt(req);
  if (fromJwt) {
    return fromJwt;
  }

  // 2) Fallback to legacy header
  const companyId = normalizeHeaderValue(req.headers["x-company-id"]);
  if (!companyId) {
    return null;
  }

  return { companyId };
}

export function attachTenant(req: TenantRequest): void {
  const tenant = extractTenantContext(req);
  if (tenant) {
    req.tenant = tenant;
  }
}
