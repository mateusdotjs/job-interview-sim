# AI Interview Simulator

# This file is not a definitive version of the project. It is a starting point, a general idea of the MVP, which still needs to be validated and discussed.

## 1. Product vision

An application that lets the user simulate personalized professional interviews based on a real job posting.

The user provides the job title and description. An AI agent analyzes that information, identifies relevant skills and responsibilities, and prepares an interview adapted to the role and seniority.

During the interview, a virtual interviewer conducts a dynamic conversation: asks technical or behavioral questions, presents scenarios and challenges, probes answers, and chooses the next topics based on the candidate's performance.

At the end, the application generates a report with a consolidated evaluation and recommendations.

**Initial scope:** a generalist application, with an initial focus on interviews for technology roles, without coupling the product logic to a specific profession.

## 2. Main flow

1. The user provides the job title and description.
2. The Job Analyzer analyzes the content and produces a `JobAnalysis` object.
3. The application presents the analysis and a suggested interview configuration.
4. The user reviews or adjusts the configuration.
5. The Interview Orchestrator starts and conducts the interview.
6. The candidate answers the questions.
7. Answers are evaluated individually, without necessarily revealing feedback during the interview.
8. The interviewer decides whether to probe the topic, move to another topic, or end.
9. At the end, the Report Generator produces the report.

``` mermaid
flowchart TD
    A[User provides job title and description] --> B[Job Analyzer]
    B --> C[JobAnalysis]
    C --> D[Interview configuration]
    D --> E[Start interview]
    E --> F[Interview Orchestrator]
    F --> G[Generate question]
    G --> H[Receive answer]
    H --> I[Evaluate answer]
    I --> J{Next action}
    J -->|Probe| G
    J -->|New topic| F
    J -->|End| K[Generate report]
    K --> L[Interview Report]
```

## 3. Main AI components

### 3.1 Job Analyzer

Receives the job title and description and extracts structured information.

Responsibilities: - Identify role and seniority. - Summarize the position. - Extract technical and behavioral skills. - Identify responsibilities and requirements. - Suggest topics that should be explored in the interview. - Classify topics by category and importance.

### 3.2 Interview Orchestrator

Coordinates the interview. Decides which topic to explore, when to probe an answer, when to change subject, and when to end.

Orchestration will be implemented with LangGraph.js. The flow must be controlled by explicit rules and transitions, without granting unrestricted autonomy to the model.

### 3.3 Interviewer / Question Generator

Formulates the questions and maintains the posture of a professional interviewer.

Must: - Ask one question at a time. - Consider the job, seniority, and conversation history. - Avoid repeated questions. - Not reveal the expected answer. - Ask follow-up questions when appropriate. - Vary interaction formats. - Keep the style defined for the interview.

### 3.4 Answer Evaluator

Evaluates each answer considering the question, the evaluation criteria, the candidate's answer, and the job context.

The evaluation must include justifications. A score alone is not enough.

### 3.5 Report Generator

Consolidates the evaluations and interview history into a final report. The overall evaluation must consider the interview as a whole, not merely the average of individual scores.

## 4. Initial data contracts

The contracts below are initial TypeScript proposals. They must be refined and validated with Zod during implementation.

### 4.1 JobAnalysis

Result of the job analysis.

``` typescript
interface JobAnalysis {
  role: string;
  seniority: string;
  summary: string;

  technicalSkills: string[];
  softSkills: string[];

  responsibilities: string[];
  requirements: string[];

  interviewTopics: {
    topic: string;
    description: string;
    category: "technical" | "behavioral" | "situational";
    importance: number; // scale from 1 to 5
  }[];
}
```

Example:

``` json
{
  "role": "Full Stack Developer",
  "seniority": "Mid-level",
  "summary": "Professional responsible for developing and maintaining web applications.",
  "technicalSkills": [
    "TypeScript",
    "Node.js",
    "React",
    "PostgreSQL"
  ],
  "softSkills": [
    "Communication",
    "Problem solving"
  ],
  "responsibilities": [
    "Develop REST APIs",
    "Maintain frontend applications"
  ],
  "requirements": [
    "Experience with TypeScript",
    "Knowledge of relational databases"
  ],
  "interviewTopics": [
    {
      "topic": "Concurrency",
      "description": "Understanding concurrent execution and common concurrency problems.",
      "category": "technical",
      "importance": 5
    },
    {
      "topic": "Problem solving",
      "description": "Ability to diagnose and resolve production issues.",
      "category": "situational",
      "importance": 4
    }
  ]
}
```

### 4.2 InterviewConfig

Interview configuration, suggested from the job analysis and adjustable by the user.

``` typescript
interface InterviewConfig {
  durationMinutes: number;

  interviewStyle:
    | "friendly"
    | "professional"
    | "challenging";

  technicalDepth:
    | "low"
    | "medium"
    | "high";

  focusAreas: {
    topic: string;
    weight: number;
  }[];

  includeTechnicalChallenges: boolean;
  includeBehavioralQuestions: boolean;
}
```

The configuration must have sensible defaults. The user does not need to fill in every option manually.

### 4.3 InterviewQuestion

Represents a question or challenge presented by the interviewer.

``` typescript
type QuestionType =
  | "conceptual"
  | "code_review"
  | "debugging"
  | "system_design"
  | "scenario_based"
  | "behavioral"
  | "follow_up";

interface InterviewQuestion {
  id: string;
  type: QuestionType;
  topic: string;
  content: string;

  challenge?: {
    language?: string;
    code?: string;
    description?: string;
  };

  evaluationCriteria: string[];
  expectedConcepts: string[];
}
```

The interface may render different presentations according to `type`. Not every technical question needs to include code.

### 4.4 AnswerEvaluation

Individual evaluation of the candidate's answer.

``` typescript
interface AnswerEvaluation {
  score: number;

  correctness:
    | "incorrect"
    | "partial"
    | "correct";

  strengths: string[];
  weaknesses: string[];
  missingConcepts: string[];

  feedback: string;
  suggestedFollowUp: string | null;
}
```

The evaluation must be contextualized by the criteria defined before or together with the question. The evaluator must not invent criteria after seeing the answer.

### 4.5 InterviewState

State used by LangGraph during execution.

``` typescript
interface InterviewState {
  jobAnalysis: JobAnalysis;
  interviewConfig: InterviewConfig;

  currentTopic: string | null;
  currentQuestion: InterviewQuestion | null;

  messages: BaseMessage[];
  questionsAsked: string[];

  evaluations: AnswerEvaluation[];

  status: "active" | "completed";
}
```

Important distinctions: - `InterviewState` represents the graph execution state. - `Interview` will be a domain entity persisted by the application. - The LangGraph Checkpointer persists checkpoints of the graph state. - The `thread_id` may use the interview ID itself, without requiring an additional identifier.

### 4.6 InterviewReport

Consolidated report at the end of the interview.

``` typescript
interface InterviewReport {
  overallScore: number;
  summary: string;

  strengths: string[];
  weaknesses: string[];

  skillsAssessment: {
    skill: string;
    score: number;
    feedback: string;
  }[];

  behavioralAssessment: {
    criterion: string;
    score: number;
    feedback: string;
  }[];

  recommendations: string[];

  questionReviews: {
    questionId: string;
    feedback: string;
    suggestedAnswer?: string;
  }[];
}
```

The report must distinguish observed evidence, identified gaps, and recommendations. It must not present inferences without support in the answers.

## 5. Interaction types

The interviewer may select different formats according to the job and the progress of the conversation.

| Type | Example |
|---|---|
| Conceptual | Explain concurrency and parallelism. |
| Code review | Identify problems in this implementation. |
| Debugging | Why does this code show unexpected behavior? |
| System design | How would you design a payment system? |
| Scenario-based | How would you investigate a production failure? |
| Behavioral | Tell me about a situation where you had to resolve a professional conflict. |
| Follow-up | You mentioned using a queue. How would you guarantee idempotency? |

Selection must consider the job analysis, the configuration, topics already explored, and previous answers.

Technical challenges must have evaluation criteria and expected concepts defined in a structured way. Evaluation must not depend only on a free-form impression from the model.

## 6. Initial architecture

The application will be a single full-stack project in React Router 7 Framework Mode, running on Node.js.

``` mermaid
flowchart TB
    A[React Router 7] --> B[Application Services]

    B --> C[Job Analyzer]
    B --> D[Interview Service]
    B --> E[Report Generator]

    D --> F[LangGraph]

    F --> G[Interviewer / Question Generator]
    F --> H[Answer Evaluator]
    F --> I[Interview Orchestrator]

    C --> J[LLM Provider]
    G --> J
    H --> J
    E --> J

    B --> K[Drizzle ORM]
    F --> L[PostgreSQL Checkpointer]

    K --> M[(PostgreSQL)]
    L --> M
```

LangGraph can run inside the application's own Node.js process. There is no initial need for NestJS, microservices, or distributed infrastructure.

### Route conventions and file organization

The project will use the **Flat Routes** system of React Router 7 Framework Mode.

The directory structure mainly organizes files. The URL is not created automatically from the subfolder hierarchy: file and directory names follow Flat Routes conventions.

**Dots (`.`) represent URL segments.** A route folder with `route.tsx` defines the route corresponding to the folder name, without adding `route` to the URL.

Examples:

| Structure | URL |
|---|---|
| `routes/teste/route.tsx` | `/teste` |
| `routes/teste.aaa/route.tsx` | `/teste/aaa` |
| `routes/teste.aaa.bbb/route.tsx` | `/teste/aaa/bbb` |
| `routes/jobs.$jobId/route.tsx` | `/jobs/:jobId` |

Route folders may contain helper files such as components, hooks, schemas, and utilities. Those files do not become routes by themselves; the `route.tsx` file identifies the route.

Organization example:

```text
app/
└── routes/
    ├── _index/
    │   └── route.tsx
    ├── jobs/
    │   ├── route.tsx
    │   ├── components/
    │   └── schemas/
    ├── jobs.$jobId/
    │   ├── route.tsx
    │   ├── components/
    │   └── utils/
    └── api.jobs.analyze/
        └── route.ts
```

In this example, the routes are `/`, `/jobs`, `/jobs/:jobId`, and `/api/jobs/analyze`.

**API route organization:** keeping an `api/` folder and expecting subfolders such as `api/jobs/analyze/route.ts` to be converted automatically into `/api/jobs/analyze` does not match the default Flat Routes convention. To follow that convention, the path can be represented as `api.jobs.analyze/route.ts`. If a different physical hierarchy is important, routes must be configured explicitly in the route configuration file (`routes.ts`).

API routes will be implemented in the same full-stack project, using React Router route mechanisms such as `loader` and `action`, according to the HTTP method and the endpoint's responsibility.

### Persistence

The application and the Checkpointer have different responsibilities:

**Domain database, accessed via Drizzle** - Interviews. - Job data. - Configurations. - Questions and answers that the application needs to query. - Evaluations and reports.

**LangGraph Checkpointer** - Graph state checkpoints. - State needed to resume execution. - State history and execution information kept by the checkpoint mechanism.

The `thread_id` identifies the persisted execution sequence. The interview ID itself may be used as `thread_id`.

## 7. Proposed stack

| Layer | Technology |
|---|---|
| Full stack | React Router 7 Framework Mode |
| Interface | React + shadcn/ui |
| UI state | Zustand, when needed |
| Validation | Zod |
| ORM | Drizzle |
| Database | PostgreSQL |
| AI orchestration | LangGraph.js |
| Model integration | LangChain.js |
| LLM provider | OpenRouter |
| Checkpointing | LangGraph Postgres Checkpointer |
| Observability and evaluation | Langfuse |

The stack is an initial proposal. Dependencies must be added according to a concrete product need.

## 8. MVP scope

### Included

- Entering the job title and description.
- Automatic job analysis.
- Interview review and configuration.
- Generalist interviews.
- Technical and behavioral questions.
- Adaptive questions and follow-ups.
- Code challenges and scenarios.
- Individual evaluation of answers.
- Consolidated final report.
- Persistence and interview resume.

### Out of initial scope

- Audio and voice features.
- RAG and vector store.
- Deep Agents and multiple autonomous agents.
- Multiple interviewers.
- Custom question library.
- LinkedIn integration.
- SaaS features, authentication, and billing.

## 9. Implementation principles

1. **Generalist by architecture:** do not encode profession-specific rules in the core of the interview engine.
2. **Controlled flow:** use LangGraph for explicit orchestration, with understandable decisions and transitions.
3. **Structured outputs:** use Zod schemas to validate analyses, questions, challenges, and evaluations generated by the LLM.
4. **Important rules in code:** do not rely exclusively on prompts to prevent repetition, control duration, or end interviews.
5. **Criteria-based evaluation:** define evaluation criteria together with the question, before evaluating the answer.
6. **Persistence with clear responsibilities:** separate application entities from LangGraph checkpoints.
7. **Lean scope:** avoid infrastructure and abstractions that do not bring demonstrable value to the MVP.

## 10. Open questions

- Define whether duration will be the main interview limit or whether there will also be a question limit.
- Define the criteria and scoring scale for answers and the report.
- Define how the interviewer decides between probing a topic and moving on to another.
- Define the testing and evaluation strategy for graph behavior, with representative scenarios.

These decisions can be closed during technical design, before implementing the full flow.
