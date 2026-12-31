import { data } from "react-router";

import type { Route } from "./+types/route";
import {
  getJobPostingFieldErrors,
  jobPostingSchema,
} from "./schemas/job-posting";
import { createJobPosting } from "~/services/create-job-posting.server";

export type { JobPostingActionData } from "./schemas/job-posting";

export function loader() {
  return data({ error: "Method not allowed" }, { status: 405 });
}

export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return data({ error: "Method not allowed" }, { status: 405 });
  }

  let payload: unknown;

  try {
    payload = await readJobPostingPayload(request);
  } catch {
    return data(
      {
        errors: {
          title: "Title is required",
          description: "Description is required",
        },
      },
      { status: 400 },
    );
  }

  const parsed = jobPostingSchema.safeParse(payload);

  if (!parsed.success) {
    return data(
      { errors: getJobPostingFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  try {
    const job = await createJobPosting(parsed.data);
    return data(job, { status: 201 });
  } catch {
    return data(
      { error: "Unable to save the job posting" },
      { status: 500 },
    );
  }
}

async function readJobPostingPayload(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    return request.json();
  }

  const formData = await request.formData();

  return {
    title: formData.get("title"),
    description: formData.get("description"),
  };
}
