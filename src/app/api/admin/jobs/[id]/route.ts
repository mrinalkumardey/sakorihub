import { isAdminAuthenticated, isSameOrigin } from "@/lib/admin-auth";
import { ApiError, errorResponse } from "@/lib/api-error";
import { validateJobInput } from "@/lib/job-validation";
import { updateJobs } from "@/lib/jobs-store";

export const runtime = "nodejs";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/** PUT /api/admin/jobs/[id] — update an entry: { job: {...} }. */
export async function PUT(request: Request, { params }: RouteParams) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ApiError(401, "Unauthorized");
    }
    if (!isSameOrigin(request)) {
      throw new ApiError(403, "Cross-site requests are not allowed.");
    }

    const { id } = await params;
    const body = (await request.json().catch(() => null)) as { job?: unknown } | null;
    if (!body || typeof body !== "object" || body.job === undefined) {
      throw new ApiError(400, "Send the job as { job: { ... } }.");
    }

    const updated = await updateJobs(
      (jobs) => {
        const index = jobs.findIndex((job) => job.id === id);
        if (index === -1) {
          throw new ApiError(404, "That job opening no longer exists.");
        }

        const result = validateJobInput(body.job, {
          existingIds: jobs.map((job) => job.id),
          currentId: id,
          // Editing an auto-scraped entry turns it into a protected manual one.
          source: "manual",
        });

        if (!result.ok) {
          throw new ApiError(400, "Please fix the errors below.", result.errors);
        }

        const next = [...jobs];
        next[index] = result.job;
        return { jobs: next, result: result.job };
      },
      `chore(admin): update job ${id}`,
    );

    return Response.json({ job: updated });
  } catch (error) {
    return errorResponse(error);
  }
}

/** DELETE /api/admin/jobs/[id] */
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    if (!(await isAdminAuthenticated())) {
      throw new ApiError(401, "Unauthorized");
    }
    if (!isSameOrigin(request)) {
      throw new ApiError(403, "Cross-site requests are not allowed.");
    }

    const { id } = await params;

    await updateJobs((jobs) => {
      if (!jobs.some((job) => job.id === id)) {
        throw new ApiError(404, "That job opening no longer exists.");
      }
      return { jobs: jobs.filter((job) => job.id !== id), result: null };
    }, `chore(admin): delete job ${id}`);

    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
