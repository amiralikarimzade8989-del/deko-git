# Architecture

The React UI renders Git state and calls typed Tauri commands. The Rust adapter invokes the detected Git executable with argument arrays, a bounded output collector and a working directory associated with an opened repository. Git is authoritative for changes, versions, work paths and recovery.

SQLite stores workspace metadata. The provider module sends HTTPS GitHub API requests and stores tokens in the platform credential store. No secrets cross the webview interface. Git transport uses the configured SSH or HTTPS credential helper.

Newly opened repositories start untrusted in each session. Initial discovery is limited to repository structure. A trust confirmation is required before repository commands. The adapter disables hooks, the configured fsmonitor and ext or file protocols, and respects Git ownership checks. Filters, credential helpers and other configured programs may still run on trusted repositories.

Mutations are serialized by shared Git directory, including linked worktrees. A background process may still use the same Git repository independently. Native Git locking protects Git data. Git process cancellation has a best-effort boundary and child processes controlled by external tools can outlive the parent. Recheck repository state after interruption. Reset creates a local recovery ref for saved history only.

Recommended release check budgets on a four-core desktop SSD are a home window within two seconds after process start, up to one second for a status refresh on a 10,000-path repository with a warm disk cache, and up to two seconds for the first page of 100 commits. These are targets for measured clean-machine release testing.
