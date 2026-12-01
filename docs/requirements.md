# Feature coverage and acceptance

The release is a working implementation of the daily workflow and a subset of the advanced specification. Completion of all acceptance criteria requires additional environment tests and features.

| Specification pages | Included | Remaining or environment-dependent |
| --- | --- | --- |
| 1–9 | Tauri, React, strict TypeScript, Git adapter, SQLite, lockfiles and tests | full IPC schema generation and settings corruption recovery |
| 10–19 | Monochrome identity, two themes, accent, resizable three-panel workspace, mode toggle, mascot, tour, Git detection | bespoke art for each tour pose and complete installer localization |
| 20–27 | Native GitHub Device Flow, OS keyring, account switch, author preview, open/create/clone, recent and restored tabs | live authorization tests with a user account, hosted organizations and account-specific transport verification |
| 28–38 | State and file categorization, per-file and per-section staging, Monaco comparison, image previews, commits, opt-in tracked-file snapshots, rule and stash tools, activity | more diff controls, non-UTF8 previews and privacy redaction audit |
| 39–55 | history, interactive parent graph, compare, searchable messages/actions, branches, merge/rebase/cherry-pick/revert/reset, conflict editing, tags, line and file history, bisect | full search fields, richer merge and rebase preview, exhaustive workflows for rename/delete conflicts and binary files |
| 56–63 | Add/edit/rename/remove remotes, fetch/pull/push, outgoing preview, upstream status, synchronization, last fetch time and GitHub API list/create/pull/release read operations | live multi-provider API adapters, provider reviews and verified server timestamp |
| 64–76 | LFS listing, submodule/worktree/sparse controls, patches, archive and bundle, config editor, signatures, maintenance, editor and terminal launching, and activity | LFS installer UX, bundle import, scheduled maintenance, extensions, template library and OS notifications |
| 77–81 | Trust gate, typed commands, confirmation, recovery ref, hidden hooks, local metadata, EN/FA and RTL, keyboard shortcuts and accessible themes | exhaustive backup/recovery tests, full parser/error translation, customizable shortcuts, third-party accessibility audit |
| 82–89 | Windows and Linux CI targets, NSIS build, optional signed update support, static site source, built-in guide, tests and repository state | clean Windows/Linux install upgrade and uninstall matrix, performance measurements, hosted static site, signed feed and update rejection tests |
| 90–97 | Version-specific command inventory and documentation links, direct workflows for common Git commands | alternative native or guided execution for some specialist commands and external tooling |
| 98–100 | Source layout, locks, licensed assets, build instructions, release notes and command matrix | cross-platform release equivalence and remaining acceptance items above |

GitHub actions use the account connected in DeKo Git through the official GitHub CLI and need user authorization. Signed updates need externally provisioned signing material and an HTTPS feed. Test repository URLs and credentials are supplied by release operators.
