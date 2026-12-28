import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/AdminDashboard";
import AdminLogin from "@/components/admin/AdminLogin";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { readJobs, type StorageBackend } from "@/lib/jobs-store";
import type { Job } from "@/types/job";

export const metadata: Metadata = {
  title: "Admin",
  description: "SakoriHub job openings admin.",
  robots: { index: false, follow: false },
};

/**
 * /admin — server-gated. Without a valid session cookie only the password form
 * renders, so no job data is ever sent to an unauthenticated browser.
 */
export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    return <AdminLogin />;
  }

  let jobs: Job[] = [];
  let backend: StorageBackend = "filesystem";
  let loadError: string | null = null;

  try {
    const snapshot = await readJobs();
    jobs = snapshot.jobs;
    backend = snapshot.backend;
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Could not load job openings.";
  }

  return (
    <AdminDashboard
      initialJobs={jobs}
      initialBackend={backend}
      loadError={loadError}
    />
  );
}
