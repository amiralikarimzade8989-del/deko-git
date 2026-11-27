# Contributing

Use a throwaway Git repository in tests. Test changes using the normal frontend and Tauri command path. Keep the option vocabulary consistent in English and Persian.

Rust integration tests invoke the installed Git in temporary folders. Frontend model tests use Vitest. The Playwright checks exercise the browser-rendered client and first-run UI. Real GitHub authorization, package installation and signed update delivery require separate environment checks.

Run `npm run coverage` to regenerate command coverage from the installed Git. A native row covers the supported flows for that command. Specialist entries link to the official documentation.

Before tagging a release, build and smoke-test the platform installers and record verified functionality. Keep provider secrets and signing private keys outside source and release logs.
