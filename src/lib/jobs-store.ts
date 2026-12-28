import { promises as fs } from "node:fs";
import path from "node:path";
import seededJobs from "../../data/jobs.json";
import { ApiError } from "@/lib/api-error";
import {
  getGithubFile,
  isGithubConfigured,
  putGithubFile,
} from "@/lib/github-contents";
import type { Job } from "@/types/job";

/**
 * Server-only storage for `data/jobs.json`.
 *
 * - Local dev / self-hosted: plain filesystem (atomic write via temp file).
 * - Vercel (read-only filesystem): GitHub Contents API, so an admin save turns
 *   into a commit that triggers a fresh deployment.
 */

export type StorageBackend = "github" | "filesystem";

export interface JobsSnapshot {
  jobs: Job[];
  backend: StorageBackend;
  /** Blob sha on the GitHub backend; required to write the next revision. */
  sha?: string;
}

const REPO_PATH = "data/jobs.json";
const LOCAL_PATH = path.join(process.cwd(), "data", "jobs.json");

export function storageBackend(): StorageBackend {
  if (!isGithubConfigured()) return "filesystem";
  if (process.env.VERCEL || process.env.FORCE_GITHUB_STORAGE === "1") {
    return "github";
  }
  return "filesystem";
}

export function parseJobsJson(raw: string): Job[] {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ApiError(500, "data/jobs.json is not valid JSON.");
  }

  if (!Array.isArray(parsed)) {
    throw new ApiError(500, "data/jobs.json must contain an array of jobs.");
  }

  return parsed as Job[];
}

export function serializeJobs(jobs: Job[]): string {
  return `${JSON.stringify(jobs, null, 2)}\n`;
}

export async function readJobs(): Promise<JobsSnapshot> {
  const backend = storageBackend();

  if (backend === "github") {
    const file = await getGithubFile(REPO_PATH);
    return { jobs: parseJobsJson(file.content), backend, sha: file.sha };
  }

  try {
    const raw = await fs.readFile(LOCAL_PATH, "utf8");
    return { jobs: parseJobsJson(raw), backend };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    // File not bundled (e.g. serverless function) — use the build-time copy.
    return { jobs: seededJobs as Job[], backend };
  }
}

export async function writeJobs(
  jobs: Job[],
  options: { sha?: string; message: string },
): Promise<{ sha?: string }> {
  const serialized = serializeJobs(jobs);

  if (storageBackend() === "github") {
    const saved = await putGithubFile({
      path: REPO_PATH,
      content: serialized,
      message: options.message,
      sha: options.sha,
    });
    return { sha: saved.sha };
  }

  if (process.env.VERCEL) {
    throw new ApiError(
      501,
      "This deployment is read-only. Add GITHUB_TOKEN and GITHUB_REPO to enable admin edits on Vercel.",
    );
  }

  await fs.mkdir(path.dirname(LOCAL_PATH), { recursive: true });
  const tempPath = `${LOCAL_PATH}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tempPath, serialized, "utf8");
  await fs.rename(tempPath, LOCAL_PATH);
  return {};
}

/**
 * Read → mutate → write. If GitHub reports a race (another commit landed
 * between our read and write) the read/mutate/write cycle runs once more.
 */
export async function updateJobs<T>(
  mutate: (jobs: Job[]) => { jobs: Job[]; result: T },
  message: string,
): Promise<T> {
  let lastError: unknown = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const snapshot = await readJobs();
    const { jobs, result } = mutate(snapshot.jobs);

    try {
      await writeJobs(jobs, { sha: snapshot.sha, message });
      return result;
    } catch (error) {
      lastError = error;
      if (error instanceof ApiError && error.status === 409 && attempt === 0) {
        continue;
      }
      throw error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new ApiError(500, "Could not save changes.");
}
