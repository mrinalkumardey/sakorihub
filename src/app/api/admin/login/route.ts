import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  checkPassword,
  clearLoginAttempts,
  clientIp,
  createSessionToken,
  isAdminConfigured,
  isLoginThrottled,
  isSameOrigin,
  isSecureRequest,
  registerFailedLogin,
} from "@/lib/admin-auth";
import { ApiError, errorResponse } from "@/lib/api-error";

export const runtime = "nodejs";

/** POST /api/admin/login — { password } → httpOnly session cookie. */
export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      throw new ApiError(403, "Cross-site requests are not allowed.");
    }

    if (!isAdminConfigured()) {
      throw new ApiError(
        503,
        "ADMIN_PASSWORD is not set on the server. Add it to .env.local (or the Vercel project settings) and restart.",
      );
    }

    const ip = clientIp(request);
    if (isLoginThrottled(ip)) {
      throw new ApiError(429, "Too many attempts. Please wait 10 minutes and try again.");
    }

    const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
    const password = typeof body?.password === "string" ? body.password : "";

    if (!password || !checkPassword(password)) {
      registerFailedLogin(ip);
      throw new ApiError(401, "Incorrect password.");
    }

    const token = createSessionToken();
    if (!token) {
      throw new ApiError(503, "Admin sessions are unavailable right now.");
    }

    clearLoginAttempts(ip);
    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      ADMIN_COOKIE,
      token,
      adminCookieOptions(isSecureRequest(request)),
    );
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
