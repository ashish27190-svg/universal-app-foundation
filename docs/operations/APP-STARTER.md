# UAF app starter — local, no-hosting profile

Use the verified Task Desk sample as the **single** starter source. Do not fork
or copy the shared foundation packages. This starter intentionally has no
backend, durable data, sign-in, offline persistence or sync. It is suitable
for proving UI and domain behavior using synthetic data only.

## Generate a new app

From the repository root using Node 24 and pinned pnpm 10.15.1:

```bash
node scripts/create-uaf-app.mjs sample-desk "Sample Desk"
pnpm install --frozen-lockfile
pnpm exec turbo build --filter=@uaf/sample-desk
pnpm --filter @uaf/sample-desk test
pnpm --filter @uaf/sample-desk exec vite preview --host 127.0.0.1 --port 4180
```

Open http://127.0.0.1:4180. Refresh clears synthetic tasks. The generator
refuses an existing app path/importer, invalid IDs, and unsafe names. It
copies only the named sample source/test/config files and adds one importer
using the already locked dependency versions. It makes no changes to
foundation packages, reference application, hosting config or services.
Use a clean working tree, review the generated diff and never run concurrent
generators or package-manager installs against the same checkout.

## What to customize

- `src/manifest.ts`: application identity and explicit capability flags.
- `src/tasks.ts`: replace the sample task domain, preserve shared entity
  metadata and revision/lifecycle semantics.
- `src/App.tsx`: replace task screens with domain workflows; reuse the UI.
- `src/tasks.test.ts` and `tests/browser.mjs`: replace sample acceptance
  tests with the actual application's behavior and data-safety tests.

For authentication, durable storage, sync, or multi-tenant requirements,
use the Household Vault reference implementation as an architectural guide.
Do not enable capabilities merely to make the manifest appear complete;
implement and verify the required adapters, policies and domain schema.
Hosted deployment still requires separate approval and private acceptance.

The draft PR's local CI tests a generated fresh app, collision/path rejection,
locked installation, build, unit tests and Chromium lifecycle without
external browser requests. No public deployment or new paid dependency.
