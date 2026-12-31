import { useFetcher } from "react-router";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import type { JobPostingActionData } from "~/routes/api.jobs/schemas/job-posting";

export function JobPostingForm() {
  const fetcher = useFetcher<JobPostingActionData>();
  const isPending = fetcher.state !== "idle";
  const data = fetcher.data;
  const errors = data && "errors" in data ? data.errors : undefined;
  const savedJob = data && "id" in data ? data : undefined;
  const formError = data && "error" in data ? data.error : undefined;

  return (
    <fetcher.Form method="post" action="/api/jobs" className="space-y-8">
      <div className="space-y-2">
        <Label htmlFor="title">Job title</Label>
        <Input
          id="title"
          name="title"
          autoComplete="off"
          aria-invalid={Boolean(errors?.title)}
          aria-describedby={errors?.title ? "title-error" : undefined}
        />
        {errors?.title ? (
          <p id="title-error" className="text-sm text-destructive">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Job description</Label>
        <Textarea
          id="description"
          name="description"
          rows={10}
          aria-invalid={Boolean(errors?.description)}
          aria-describedby={
            errors?.description ? "description-error" : undefined
          }
        />
        {errors?.description ? (
          <p id="description-error" className="text-sm text-destructive">
            {errors.description}
          </p>
        ) : null}
      </div>

      {formError ? (
        <p className="text-sm text-destructive">{formError}</p>
      ) : null}

      {savedJob ? (
        <p className="text-sm text-foreground">
          Job posting saved: {savedJob.title}
        </p>
      ) : null}

      <Button type="submit" disabled={isPending}>
        {isPending ? "Saving..." : "Save job posting"}
      </Button>
    </fetcher.Form>
  );
}
