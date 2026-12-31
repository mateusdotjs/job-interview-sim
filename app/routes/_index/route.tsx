import type { Route } from "./+types/route";
import { JobPostingForm } from "./components/job-posting-form";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "AI Interview Simulator" },
    {
      name: "description",
      content: "Provide a job title and description to start.",
    },
  ];
}

export default function IndexRoute() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-2xl flex-col justify-center px-6 py-16">
      <div className="space-y-3">
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          AI Interview Simulator
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Describe the job
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter the job title and description. The posting is stored so a later
          interview can use it.
        </p>
      </div>

      <div className="mt-10">
        <JobPostingForm />
      </div>
    </main>
  );
}
