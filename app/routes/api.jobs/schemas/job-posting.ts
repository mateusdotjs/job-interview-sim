import { z } from "zod";

export const TITLE_MAX_LENGTH = 200;
export const DESCRIPTION_MAX_LENGTH = 20_000;

export const jobPostingSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .trim()
    .min(1, "Title is required")
    .max(TITLE_MAX_LENGTH, `Title must be at most ${TITLE_MAX_LENGTH} characters`),
  description: z
    .string({ error: "Description is required" })
    .trim()
    .min(1, "Description is required")
    .max(
      DESCRIPTION_MAX_LENGTH,
      `Description must be at most ${DESCRIPTION_MAX_LENGTH} characters`,
    ),
});

export type JobPostingInput = z.infer<typeof jobPostingSchema>;

export type JobPostingFieldErrors = {
  title?: string;
  description?: string;
};

export type JobPostingActionData =
  | {
      id: string;
      title: string;
      description: string;
    }
  | {
      errors: JobPostingFieldErrors;
    }
  | {
      error: string;
    };

export function getJobPostingFieldErrors(
  error: z.ZodError<JobPostingInput>,
): JobPostingFieldErrors {
  const { fieldErrors } = z.flattenError(error);

  return {
    title: fieldErrors.title?.[0],
    description: fieldErrors.description?.[0],
  };
}
