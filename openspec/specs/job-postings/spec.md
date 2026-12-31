# job-postings Specification

## Purpose

Lets a user submit a job title and description and stores that posting as the starting record for a later interview.

## Requirements

### Requirement: Job posting form
The system SHALL present a form at `/` with a job title field and a job description field, and SHALL submit those values to `POST /api/jobs`.

#### Scenario: Form is shown on the home page
- **WHEN** a user opens `/`
- **THEN** the page shows a job title field, a job description field, and a control to submit the posting

#### Scenario: Form submits to the API prefix
- **WHEN** a user submits the form with a title and description
- **THEN** the browser sends those values to `POST /api/jobs`

### Requirement: Persist a valid job posting
The system SHALL accept `POST /api/jobs` with a job title and description, persist a new job posting, and return the stored record. Backend mutation URLs for this capability SHALL use the `api/` prefix.

#### Scenario: Valid posting is stored
- **WHEN** a client sends `POST /api/jobs` with a non-empty title and a non-empty description
- **THEN** the system stores a new job posting with that title and description
- **AND** the response status is 201
- **AND** the response body includes the stored posting identifier, title, and description

#### Scenario: Successful submit confirms persistence
- **WHEN** a user submits a valid title and description from the form
- **THEN** the page stays on `/`
- **AND** the page shows that the posting was saved

### Requirement: Reject invalid job postings
The system SHALL reject `POST /api/jobs` when the title or description is missing, blank after trimming, not a string, or longer than the allowed size, and SHALL NOT persist a posting in that case. The title SHALL be at most 200 characters and the description SHALL be at most 20000 characters after trimming.

#### Scenario: Missing title is rejected
- **WHEN** a client sends `POST /api/jobs` without a usable title
- **THEN** the response status is 400
- **AND** the response identifies the title as invalid
- **AND** no job posting is stored

#### Scenario: Missing description is rejected
- **WHEN** a client sends `POST /api/jobs` without a usable description
- **THEN** the response status is 400
- **AND** the response identifies the description as invalid
- **AND** no job posting is stored

#### Scenario: Invalid form submit shows field errors
- **WHEN** a user submits the form with a blank title or blank description
- **THEN** the page stays on `/`
- **AND** the page shows the corresponding field error
- **AND** no job posting is stored

#### Scenario: Oversized title is rejected
- **WHEN** a client sends `POST /api/jobs` with a title longer than 200 characters after trimming
- **THEN** the response status is 400
- **AND** the response identifies the title as invalid
- **AND** no job posting is stored

### Requirement: Job analysis stays out of this flow
The system SHALL store the submitted title and description without analyzing the job, generating interview configuration, or starting an interview.

#### Scenario: Submit does not start analysis
- **WHEN** a valid job posting is stored
- **THEN** the system does not produce a job analysis
- **AND** the system does not start an interview
