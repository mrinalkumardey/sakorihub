/**
 * Shared error type for the admin API so route handlers can map failures to
 * HTTP status codes and the admin UI can show a sensible message.
 */
export class ApiError extends Error {
  readonly status: number;
  /** Optional field-level validation messages. */
  readonly details?: string[];

  constructor(status: number, message: string, details?: string[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

/** Convert any thrown value into a JSON error response. */
export function errorResponse(error: unknown): Response {
  if (error instanceof ApiError) {
    return Response.json(
      { error: error.message, ...(error.details ? { errors: error.details } : {}) },
      { status: error.status },
    );
  }

  console.error("[admin-api]", error);
  const message =
    error instanceof Error ? error.message : "Unexpected server error.";
  return Response.json({ error: message }, { status: 500 });
}
