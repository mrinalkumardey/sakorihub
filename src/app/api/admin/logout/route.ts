import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  isSameOrigin,
  isSecureRequest,
} from "@/lib/admin-auth";
import { ApiError, errorResponse } from "@/lib/api-error";

export const runtime = "nodejs";

/** POST /api/admin/logout — clears the session cookie. */
export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) {
      throw new ApiError(403, "Cross-site requests are not allowed.");
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set(ADMIN_COOKIE, "", {
      ...adminCookieOptions(isSecureRequest(request)),
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
