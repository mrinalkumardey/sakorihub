import { cookies } from "next/headers";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Server-only auth helpers for the /admin panel.
 *
 * Sessions are stateless: a short `admin.<expiry>.<hmac>` token in an httpOnly
 * cookie, signed with a key derived from ADMIN_PASSWORD (or ADMIN_SESSION_SECRET).
 * No database, no extra dependencies, works identically on localhost and Vercel.
 */

export const ADMIN_COOKIE = "sakorihub_admin";

const SCOPE = "admin";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

/* ------------------------------ config ------------------------------ */

function adminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  return password ? password : null;
}

export function isAdminConfigured(): boolean {
  return adminPassword() !== null;
}

function sessionSecret(): string | null {
  const password = adminPassword();
  if (!password) return null;

  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  if (explicit) return explicit;

  // Derived from the password, so changing the password signs old sessions out.
  return createHash("sha256").update(`sakorihub-admin:${password}`).digest("hex");
}

/* ---------------------------- credentials --------------------------- */

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Constant-time password check (hashing first hides the length). */
export function checkPassword(candidate: string): boolean {
  const password = adminPassword();
  if (!password) return false;
  return timingSafeEqual(sha256(candidate), sha256(password));
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

/** Build a session cookie value: `admin.<epochSeconds>.<hmac>`. */
export function createSessionToken(now: number = Date.now()): string | null {
  const secret = sessionSecret();
  if (!secret) return null;

  const expiresAt = Math.floor(now / 1000) + SESSION_TTL_SECONDS;
  const payload = `${SCOPE}.${expiresAt}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionToken(
  token: string | null | undefined,
  now: number = Date.now(),
): boolean {
  const secret = sessionSecret();
  if (!secret || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [scope, expiresAt, signature] = parts;
  if (scope !== SCOPE) return false;

  const expiry = Number(expiresAt);
  if (!Number.isFinite(expiry) || expiry * 1000 <= now) return false;

  const expected = sign(`${scope}.${expiresAt}`, secret);
  const given = Buffer.from(signature, "utf8");
  const wanted = Buffer.from(expected, "utf8");
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

/* ------------------------- request utilities ------------------------ */

/** True when the current request carries a valid, unexpired admin cookie. */
export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export function adminCookieOptions(secure: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

/** Works behind proxies (Vercel) as well as on plain localhost http. */
export function isSecureRequest(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  return new URL(request.url).protocol === "https:";
}

/** SameSite=Lax is the first line of defence; this rejects cross-site posts too. */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");

  try {
    return host !== null && new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() ?? "unknown";
}

/* --------------------- best-effort login throttle ------------------- */

const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

export function isLoginThrottled(ip: string, now: number = Date.now()): boolean {
  const entry = attempts.get(ip);
  if (!entry) return false;
  if (entry.resetAt <= now) {
    attempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

export function registerFailedLogin(ip: string, now: number = Date.now()): void {
  const entry = attempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  entry.count += 1;
}

export function clearLoginAttempts(ip: string): void {
  attempts.delete(ip);
}
