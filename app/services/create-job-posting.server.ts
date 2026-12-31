import { db } from "~/db/client.server";
import { jobs } from "~/db/schema";

export type CreateJobPostingInput = {
  title: string;
  description: string;
};

export async function createJobPosting(input: CreateJobPostingInput) {
  const [job] = await db
    .insert(jobs)
    .values({
      title: input.title,
      description: input.description,
    })
    .returning({
      id: jobs.id,
      title: jobs.title,
      description: jobs.description,
    });

  if (!job) {
    throw new Error("Failed to create job posting");
  }

  return job;
}
