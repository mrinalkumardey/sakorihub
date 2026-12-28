import { ApiError } from "@/lib/api-error";

/**
 * Minimal GitHub Contents API client (server-only) used to read/write
 * `data/jobs.json` on Vercel, where the deployment filesystem is read-only.
 *
 * Needs a fine-grained token with "Contents: Read and write" on GITHUB_REPO.
 */

export interface GithubFile {
  content: string;
  sha: string;
}

const DEFAULT_API_BASE = "https://api.github.com";
const API_VERSION = "2022-11-28";

function apiBase(): string {
  return (process.env.GITHUB_API_BASE?.trim() || DEFAULT_API_BASE).replace(
    /\/+$/,
    "",
  );
}

export function isGithubConfigured(): boolean {
  return Boolean(
    process.env.GITHUB_TOKEN?.trim() && process.env.GITHUB_REPO?.trim(),
  );
}

function githubConfig() {
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim();
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";

  if (!token || !repo) {
    throw new ApiError(
      503,
      "GitHub storage is not configured. Set GITHUB_TOKEN and GITHUB_REPO.",
    );
  }

  return { token, repo, branch };
}

function contentsUrl(repo: string, path: string, query: string): string {
  return `${apiBase()}/repos/${repo}/contents/${path}${query}`;
}

function githubHeaders(token: string, withJsonBody = false): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": API_VERSION,
    "User-Agent": "SakoriHub-Admin",
    ...(withJsonBody ? { "Content-Type": "application/json" } : {}),
  };
}

/** Read a text file from the repo, together with the blob sha needed to write it back. */
export async function getGithubFile(path: string): Promise<GithubFile> {
  const { token, repo, branch } = githubConfig();

  const response = await fetch(
    contentsUrl(repo, path, `?ref=${encodeURIComponent(branch)}`),
    { headers: githubHeaders(token), cache: "no-store" },
  );

  if (!response.ok) {
    throw new ApiError(
      502,
      `GitHub read failed (${response.status}). Check GITHUB_TOKEN, GITHUB_REPO and GITHUB_BRANCH.`,
    );
  }

  const payload = (await response.json()) as {
    content?: unknown;
    sha?: unknown;
  };

  if (typeof payload.content !== "string" || typeof payload.sha !== "string") {
    throw new ApiError(502, "Unexpected response from the GitHub Contents API.");
  }

  // The API returns base64 with embedded newlines; Buffer handles those.
  const content = Buffer.from(payload.content, "base64").toString("utf8");
  return { content, sha: payload.sha };
}

/**
 * Create or update a text file on the given branch.
 * A sha mismatch (someone else committed in between) surfaces as a 409.
 */
export async function putGithubFile(input: {
  path: string;
  content: string;
  message: string;
  sha?: string;
}): Promise<GithubFile> {
  const { token, repo, branch } = githubConfig();

  const response = await fetch(contentsUrl(repo, input.path, ""), {
    method: "PUT",
    headers: githubHeaders(token, true),
    cache: "no-store",
    body: JSON.stringify({
      message: input.message,
      content: Buffer.from(input.content, "utf8").toString("base64"),
      branch,
      ...(input.sha ? { sha: input.sha } : {}),
    }),
  });

  if (response.status === 409 || response.status === 422) {
    throw new ApiError(
      409,
      "The jobs file changed while saving. Please try again.",
    );
  }

  if (!response.ok) {
    throw new ApiError(
      502,
      `GitHub write failed (${response.status}). Check that the token can write repository contents.`,
    );
  }

  const payload = (await response.json()) as { content?: { sha?: string } };
  return { content: input.content, sha: payload.content?.sha ?? input.sha ?? "" };
}
