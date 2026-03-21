# AI UI Testing MVP Design

## Goal

Build a browser-only, single-user, local-first desktop product that helps non-coding functional testers turn manual UI test activity into editable, replayable test flows.

## Product Statement

The v1 product is not a code generator first. It is an AI-assisted flow recorder, editor, replay runner, and repair surface for browser UI testing.

The primary user-facing artifact is a structured test flow that can be reviewed, edited, replayed step-by-step, and repaired when it fails.

## Target Users

- Functional testers who understand requirements and manual test cases
- Users with little or no scripting ability
- Users who need higher test throughput without becoming automation engineers

## v1 Scope

- Browser testing only
- Chromium only
- Single-user, local-first desktop application
- Thin backend for AI analysis and optional future sync
- Recording, editing, replay, failure inspection, and repair suggestions

## Explicit Non-Goals

- Cross-browser support
- Mobile app testing
- API testing
- CI orchestration and team reporting
- Code export as the primary workflow
- Complex visual diffing
- Full automation for CAPTCHA, MFA, SMS, or SSO edge cases
- High-complexity multi-window, cross-origin, plugin-page, or drag-upload scenarios as first-class targets

## Core Product Loop

1. The user creates a test case and launches a controlled browser.
2. The user performs manual test actions as usual.
3. The system records actions plus page context.
4. AI converts the recording into a structured flow.
5. The user reviews and edits steps and assertions.
6. The user replays the whole flow or a single step.
7. On failure, the system shows step-level diagnostics and repair suggestions.
8. The user edits and retries from the failing step.

The core v1 value is the complete loop:

- Record
- Understand
- Edit
- Replay

Without editability and step replay, the recording has no long-term value.

## Primary Domain Objects

### Project

A local workspace for one application under test.

### Flow / Test Case

A structured browser test the user can record, edit, and rerun.

### Step

A single action or assertion with replay metadata.

Suggested minimum fields:

- `id`
- `kind`
- `name`
- `locator`
- `input`
- `wait`
- `assertion`
- `replayStrategy`

### Run

One execution of a flow, including step outcomes.

### Artifact

Supporting execution evidence such as screenshots, page URL, DOM summary, and error details.

## Architecture

### 1. Desktop App Shell

Owns the product UI and local orchestration:

- project list
- flow list
- step editor
- execution history
- run results

### 2. Controlled Browser Runtime

Launches and manages a Chromium runtime under product control so recording and replay happen in a consistent environment.

### 3. Recorder / Context Collector

Captures more than raw clicks. Minimum useful capture includes:

- user action
- URL
- page title
- screenshot
- element traits
- locator candidates
- limited DOM summary
- minimal network context when relevant

### 4. Flow Model + Step Editor

Transforms raw recorded events into structured steps that the user can understand and edit. Users edit structured business steps, not source code.

### 5. Deterministic Execution Engine

Executes replay from the structured flow. AI does not drive step execution at runtime. Replay must be deterministic, reproducible, and debuggable.

### 6. Thin Backend + AI Service

Owns:

- AI model invocation
- recording analysis jobs
- repair suggestion jobs
- optional future sync hooks

The backend is intentionally thin in v1.

## AI Boundary

AI is assistive, not authoritative at execution time.

AI may:

- map recordings into steps
- suggest assertions
- suggest better locators
- summarize failures
- propose repair actions

AI must not:

- improvise replay decisions live instead of using the deterministic engine
- hide execution behavior behind opaque agent reasoning

## Local-First Data Model

Local storage is primary in v1.

Recommended split:

- SQLite for structured records such as projects, flows, steps, runs, and artifact metadata
- local filesystem for screenshots and page snapshots

This keeps the main workflow usable even if the backend is degraded.

## Supported v1 Step Types

- open URL
- click
- input text
- select option
- keyboard actions such as Enter and Tab
- wait for element, text, visibility, or URL change
- basic assertions

## Supported v1 Assertions

- text exists
- element exists
- element is visible
- element is enabled or disabled
- URL matches expectation
- page title matches expectation

Assertions should remain readable to non-coders.

## Failure Handling Requirements

Every failed run should show:

- the failing step
- a screenshot
- page URL and basic page context
- failure type such as missing element, timeout, bad assertion, or navigation mismatch
- the option to rerun from the failing step
- an editable step form
- AI repair suggestions

## UX Structure

Recommended desktop layout:

- Left sidebar: projects, flows, recent runs
- Center pane: step list and flow timeline
- Right pane: step details and editable fields
- Top toolbar: record, stop, replay all, replay from step, save
- Bottom drawer or panel: execution logs, failure evidence, and repair suggestions

## Core User Flows

### Record a New Flow

1. Create flow
2. Start recording
3. Perform browser actions
4. Stop recording
5. Review generated steps
6. Edit steps and assertions
7. Replay to validate

### Edit an Existing Flow

1. Open a saved flow
2. Select a step
3. Edit action, locator, wait, or assertion
4. Replay the step
5. Replay the full flow

### Repair a Failed Run

1. Open run result
2. Inspect failing step and evidence
3. Accept or reject AI suggestion
4. Edit step if needed
5. Replay from the failing step

## Minimal Technical Landing Strategy

Validate the closed loop before optimizing AI quality.

Build first:

1. Desktop shell
2. Controlled Chromium runtime
3. Recorder with minimal context capture
4. Structured flow model
5. Deterministic replay engine
6. Local storage

Delay or weaken at first:

- deep selector healing
- complex AI suggestions
- account systems
- team sync
- reporting platform

## Milestones

### Milestone 1: Record and Replay Immediately

Record a simple login or search flow and replay it successfully in the same environment.

### Milestone 2: Persist and Replay Later

Restart the app, reopen the saved flow, and replay it again.

### Milestone 3: Edit One Step and Replay

Change one locator or assertion and replay from that step.

### Milestone 4: Show Repair Guidance

Force a failure and surface step-level diagnostics plus a usable repair suggestion.

## Recommendation

The product should be built around one principle:

Make deterministic, locally maintainable replay real before investing in deeper AI sophistication.

That sequence validates the actual product value instead of only validating that AI can generate plausible output.

## Operator Workflow Notes

The current MVP slices now support the full operator loop at the level needed for milestone verification:

- record browser actions into a readable step timeline
- edit a single step before replay
- replay deterministically from a chosen step
- inspect the failed run evidence and repair guidance

For the current workspace, the operational verification path is:

1. run `pnpm verify`
2. confirm the desktop package passes recorder, replay, renderer, and repair smoke tests
3. use the desktop shell terminology in docs and demos: **Start Recording**, **Replay Step**, **Run Status**, and **Repair Suggestion**

The package-level `dev` commands are intentionally lightweight watch loops over the existing test suites. They are useful for iteration on the current MVP slices, but they are not yet a packaged desktop/electron launcher or a full gateway hosting workflow.
