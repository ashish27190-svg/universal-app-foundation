# Task Desk — second-app reuse proof

Synthetic, session-only demonstration of a task domain, independent of Household Vault.
Uses the existing core entity/revision contract, configuration manifest, in-memory repository,
and UI components. Authentication, persistent storage, offline persistence, sync, and hosted
deployment are deliberately absent. Refresh discards data. Do not enter personal or business data.

Acceptance: existing core packages unchanged; five focused unit scenarios including stale
revision rejection and reversible deletion; real Chromium create/rename/complete/delete/restore,
mobile-size viewport, reload clears session, no external requests; repository CI passes.
This is not a hosted app, durable-storage demonstration or production acceptance.

Local reproduction (optional): install locked dependencies, run
`pnpm exec turbo build --filter=@uaf/task-demo`, then
`pnpm --filter @uaf/task-demo exec vite preview --host 127.0.0.1 --port 4180`.
The GitHub workflow tests it without a personal laptop or cloud account.
