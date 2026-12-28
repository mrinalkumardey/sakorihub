import { isAdminAuthenticated, isSameOrigin } from "@/lib/admin-auth";
import { ApiError, errorResponse } from "@/lib/api-error";
import { validateJobInput } from "@/lib/job-validation";
import { readJobs, updateJobs } from "@/lib/jobs-store";

export const runtime = "nodejs";

/** GET /api/admin/jobs — the full list plus which storage backend is active. */
export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ApiError(401, "Unauthorized");
    }

    const snapshot = await readJobs();
    return Response.json({ jobs: snapshot.jobs, backend: snapshot.backend });
  } catch (error) {
    return errorResponse(error);
  }
}

/** POST /api/admin/jobs — create a manual entry: { job: {...} }. */
export async function POST(request: Request) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ApiError(401, "Unauthorized");
    }
    if (!isSameOrigin(request)) {
      throw new ApiError(403, "Cross-site requests are not allowed.");
    }

    const body = (await request.json().catch(() => null)) as { job?: unknown } | null;
    if (!body || typeof body !== "object" || body.job === undefined) {
      throw new ApiError(400, "Send the job as { job: { ... } }.");
    }

    const created = await updateJobs(
      (jobs) => {
        const result = validateJobInput(body.job, {
          existingIds: jobs.map((job) => job.id),
          source: "manual",
        });

        if (!result.ok) {
          throw new ApiError(400, "Please fix the errors below.", result.errors);
        }

        return { jobs: [result.job, ...jobs], result: result.job };
      },
      "chore(admin): add job opening",
    );

    return Response.json({ job: created }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
