# Git command coverage

Inventory from `git version 2.55.0.windows.5`.

A native row means the application exposes at least one supported flow for the command. Specialist entries link to the official reference.
Git options can differ across versions. The app uses the installed Git to generate its own catalog.

| Command | Classification | Location | Risk | Evidence | Purpose |
| --- | --- | --- | --- | --- | --- |
| `add` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | Add file contents to the index |
| `am` | Guided documentation | [Git reference](https://git-scm.com/docs/git-am) | Varies by options | Unverified | Apply a series of patches from a mailbox |
| `annotate` | Guided documentation | [Git reference](https://git-scm.com/docs/git-annotate) | Varies by options | Unverified | Annotate file lines with commit information |
| `apply` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Apply a patch to files and/or to the index |
| `archimport` | External | [Git reference](https://git-scm.com/docs/git-archimport) | Varies by options | Unverified | Import a GNU Arch repository into Git |
| `archive` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Create an archive of files from a named tree |
| `attributes` | Guided documentation | [Git reference](https://git-scm.com/docs/git-attributes) | Varies by options | Unverified | Defining attributes per path |
| `backfill` | Guided documentation | [Git reference](https://git-scm.com/docs/git-backfill) | Varies by options | Unverified | Download missing objects in a partial clone |
| `bisect` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Use binary search to find the commit that introduced a bug |
| `blame` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Show what revision and author last modified each line of a file |
| `branch` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | List, create, or delete branches |
| `bugreport` | Guided documentation | [Git reference](https://git-scm.com/docs/git-bugreport) | Varies by options | Unverified | Collect information for user to file a bug report |
| `bundle` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Move objects and refs by archive |
| `cat-file` | Guided documentation | [Git reference](https://git-scm.com/docs/git-cat-file) | Varies by options | Unverified | Provide contents or details of repository objects |
| `check-attr` | Guided documentation | [Git reference](https://git-scm.com/docs/git-check-attr) | Varies by options | Unverified | Display gitattributes information |
| `check-ignore` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Debug gitignore / exclude files |
| `check-mailmap` | Guided documentation | [Git reference](https://git-scm.com/docs/git-check-mailmap) | Varies by options | Unverified | Show canonical names and email addresses of contacts |
| `check-ref-format` | Guided documentation | [Git reference](https://git-scm.com/docs/git-check-ref-format) | Varies by options | Unverified | Ensures that a reference name is well formed |
| `checkout` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Switch branches or restore working tree files |
| `checkout-index` | Guided documentation | [Git reference](https://git-scm.com/docs/git-checkout-index) | State or data changes | Unverified | Copy files from the index to the working tree |
| `cherry` | Guided documentation | [Git reference](https://git-scm.com/docs/git-cherry) | Varies by options | Unverified | Find commits yet to be applied to upstream |
| `cherry-pick` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Apply the changes introduced by some existing commits |
| `citool` | External | [Git reference](https://git-scm.com/docs/git-citool) | Varies by options | Unverified | Graphical alternative to git-commit |
| `clean` | Guided documentation | [Git reference](https://git-scm.com/docs/git-clean) | State or data changes | Unverified | Remove untracked files from the working tree |
| `cli` | Guided documentation | [Git reference](https://git-scm.com/docs/git-cli) | Varies by options | Unverified | Git command-line interface and conventions |
| `clone` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Clone a repository into a new directory |
| `column` | Guided documentation | [Git reference](https://git-scm.com/docs/git-column) | Varies by options | Unverified | Display data in columns |
| `commit` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | Record changes to the repository |
| `commit-graph` | Guided documentation | [Git reference](https://git-scm.com/docs/git-commit-graph) | Varies by options | Unverified | Write and verify Git commit-graph files |
| `commit-tree` | Guided documentation | [Git reference](https://git-scm.com/docs/git-commit-tree) | Varies by options | Unverified | Create a new commit object |
| `config` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Get and set repository or global options |
| `count-objects` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Count unpacked number of objects and their disk consumption |
| `credential` | Guided documentation | [Git reference](https://git-scm.com/docs/git-credential) | Varies by options | Unverified | Retrieve and store user credentials |
| `credential-cache` | Guided documentation | [Git reference](https://git-scm.com/docs/git-credential-cache) | Varies by options | Unverified | Helper to temporarily store passwords in memory |
| `credential-manager` | Unavailable in inventory | [Git reference](https://git-scm.com/docs/git-credential-manager) | Varies | Unverified | Optional tool or command absent from this Git inventory |
| `credential-store` | Guided documentation | [Git reference](https://git-scm.com/docs/git-credential-store) | Varies by options | Unverified | Helper to store credentials on disk |
| `cvsexportcommit` | Guided documentation | [Git reference](https://git-scm.com/docs/git-cvsexportcommit) | Varies by options | Unverified | Export a single commit to a CVS checkout |
| `cvsimport` | External | [Git reference](https://git-scm.com/docs/git-cvsimport) | Varies by options | Unverified | Salvage your data out of another SCM people love to hate |
| `cvsserver` | Guided documentation | [Git reference](https://git-scm.com/docs/git-cvsserver) | Varies by options | Unverified | A CVS server emulator for Git |
| `daemon` | Guided documentation | [Git reference](https://git-scm.com/docs/git-daemon) | Varies by options | Unverified | A really simple server for Git repositories |
| `describe` | Guided documentation | [Git reference](https://git-scm.com/docs/git-describe) | Varies by options | Unverified | Give an object a human readable name based on an available ref |
| `diagnose` | Guided documentation | [Git reference](https://git-scm.com/docs/git-diagnose) | Varies by options | Unverified | Generate a zip archive of diagnostic information |
| `diff` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | Show changes between commits, commit and working tree, etc |
| `diff-files` | Guided documentation | [Git reference](https://git-scm.com/docs/git-diff-files) | Varies by options | Unverified | Compares files in the working tree and the index |
| `diff-index` | Guided documentation | [Git reference](https://git-scm.com/docs/git-diff-index) | Varies by options | Unverified | Compare a tree to the working tree or index |
| `diff-pairs` | Guided documentation | [Git reference](https://git-scm.com/docs/git-diff-pairs) | Varies by options | Unverified | Compare the content and mode of provided blob pairs |
| `diff-tree` | Guided documentation | [Git reference](https://git-scm.com/docs/git-diff-tree) | Varies by options | Unverified | Compares the content and mode of blobs found via two tree objects |
| `difftool` | Guided documentation | [Git reference](https://git-scm.com/docs/git-difftool) | Varies by options | Unverified | Show changes using common diff tools |
| `fast-export` | Guided documentation | [Git reference](https://git-scm.com/docs/git-fast-export) | Varies by options | Unverified | Git data exporter |
| `fast-import` | Guided documentation | [Git reference](https://git-scm.com/docs/git-fast-import) | Varies by options | Unverified | Backend for fast Git data importers |
| `fetch` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Download objects and refs from another repository |
| `fetch-pack` | Guided documentation | [Git reference](https://git-scm.com/docs/git-fetch-pack) | Varies by options | Unverified | Receive missing objects from another repository |
| `filter-branch` | Guided documentation | [Git reference](https://git-scm.com/docs/git-filter-branch) | Varies by options | Unverified | Rewrite branches |
| `fmt-merge-msg` | Guided documentation | [Git reference](https://git-scm.com/docs/git-fmt-merge-msg) | Varies by options | Unverified | Produce a merge commit message |
| `for-each-ref` | Guided documentation | [Git reference](https://git-scm.com/docs/git-for-each-ref) | Varies by options | Unverified | Output information on each ref |
| `for-each-repo` | Guided documentation | [Git reference](https://git-scm.com/docs/git-for-each-repo) | Varies by options | Unverified | Run a Git command on a list of repositories |
| `format-bundle` | Guided documentation | [Git reference](https://git-scm.com/docs/git-format-bundle) | Varies by options | Unverified | The bundle file format |
| `format-chunk` | Guided documentation | [Git reference](https://git-scm.com/docs/git-format-chunk) | Varies by options | Unverified | Chunk-based file formats |
| `format-commit-graph` | Guided documentation | [Git reference](https://git-scm.com/docs/git-format-commit-graph) | Varies by options | Unverified | Git commit-graph format |
| `format-index` | Guided documentation | [Git reference](https://git-scm.com/docs/git-format-index) | Varies by options | Unverified | Git index format |
| `format-pack` | Guided documentation | [Git reference](https://git-scm.com/docs/git-format-pack) | Varies by options | Unverified | Git pack format |
| `format-patch` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Prepare patches for e-mail submission |
| `format-rev` | Guided documentation | [Git reference](https://git-scm.com/docs/git-format-rev) | Varies by options | Unverified | EXPERIMENTAL: Pretty format revisions on demand |
| `format-signature` | Guided documentation | [Git reference](https://git-scm.com/docs/git-format-signature) | Varies by options | Unverified | Git cryptographic signature formats |
| `fsck` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Verifies the connectivity and validity of the objects in the database |
| `gc` | Guided documentation | [Git reference](https://git-scm.com/docs/git-gc) | State or data changes | Unverified | Cleanup unnecessary files and optimize the local repository |
| `get-tar-commit-id` | Guided documentation | [Git reference](https://git-scm.com/docs/git-get-tar-commit-id) | Varies by options | Unverified | Extract commit ID from an archive created using git-archive |
| `gitk` | External | [Git reference](https://git-scm.com/docs/git-gitk) | Varies by options | Unverified | The Git repository browser |
| `gitweb` | Guided documentation | [Git reference](https://git-scm.com/docs/git-gitweb) | Varies by options | Unverified | Git web interface (web frontend to Git repositories) |
| `grep` | Guided documentation | [Git reference](https://git-scm.com/docs/git-grep) | Varies by options | Unverified | Print lines matching a pattern |
| `gui` | External | [Git reference](https://git-scm.com/docs/git-gui) | Varies by options | Unverified | A portable graphical interface to Git |
| `hash-object` | Guided documentation | [Git reference](https://git-scm.com/docs/git-hash-object) | Varies by options | Unverified | Compute object ID and optionally create an object from a file |
| `help` | Guided documentation | [Git reference](https://git-scm.com/docs/git-help) | Varies by options | Unverified | Display help information about Git |
| `history` | Guided documentation | [Git reference](https://git-scm.com/docs/git-history) | Varies by options | Unverified | EXPERIMENTAL: Rewrite history |
| `hook` | Guided documentation | [Git reference](https://git-scm.com/docs/git-hook) | Varies by options | Unverified | Run Git hooks |
| `hooks` | Guided documentation | [Git reference](https://git-scm.com/docs/git-hooks) | Varies by options | Unverified | Hooks used by Git |
| `http-backend` | Guided documentation | [Git reference](https://git-scm.com/docs/git-http-backend) | Varies by options | Unverified | Server side implementation of Git over HTTP |
| `ignore` | Guided documentation | [Git reference](https://git-scm.com/docs/git-ignore) | Varies by options | Unverified | Specifies intentionally untracked files to ignore |
| `imap-send` | Guided documentation | [Git reference](https://git-scm.com/docs/git-imap-send) | Publishing | Unverified | Send a collection of patches from stdin to an IMAP folder |
| `index-pack` | Guided documentation | [Git reference](https://git-scm.com/docs/git-index-pack) | Varies by options | Unverified | Build pack index file for an existing packed archive |
| `init` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | Create an empty Git repository or reinitialize an existing one |
| `instaweb` | Guided documentation | [Git reference](https://git-scm.com/docs/git-instaweb) | Varies by options | Unverified | Instantly browse your working repository in gitweb |
| `interpret-trailers` | Guided documentation | [Git reference](https://git-scm.com/docs/git-interpret-trailers) | Varies by options | Unverified | Add or parse structured information in commit messages |
| `last-modified` | Guided documentation | [Git reference](https://git-scm.com/docs/git-last-modified) | Varies by options | Unverified | EXPERIMENTAL: Show when files were last modified |
| `lfs` | Unavailable in inventory | [Git reference](https://git-scm.com/docs/git-lfs) | Varies | Unverified | Optional tool or command absent from this Git inventory |
| `log` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | Show commit logs |
| `ls-files` | Guided documentation | [Git reference](https://git-scm.com/docs/git-ls-files) | Varies by options | Unverified | Show information about files in the index and the working tree |
| `ls-remote` | Guided documentation | [Git reference](https://git-scm.com/docs/git-ls-remote) | Varies by options | Unverified | List references in a remote repository |
| `ls-tree` | Guided documentation | [Git reference](https://git-scm.com/docs/git-ls-tree) | Varies by options | Unverified | List the contents of a tree object |
| `mailinfo` | Guided documentation | [Git reference](https://git-scm.com/docs/git-mailinfo) | Varies by options | Unverified | Extracts patch and authorship from a single e-mail message |
| `mailmap` | Guided documentation | [Git reference](https://git-scm.com/docs/git-mailmap) | Varies by options | Unverified | Map author/committer names and/or E-Mail addresses |
| `mailsplit` | Guided documentation | [Git reference](https://git-scm.com/docs/git-mailsplit) | Varies by options | Unverified | Simple UNIX mbox splitter program |
| `maintenance` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Run tasks to optimize Git repository data |
| `merge` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | Join two or more development histories together |
| `merge-base` | Guided documentation | [Git reference](https://git-scm.com/docs/git-merge-base) | Varies by options | Unverified | Find as good common ancestors as possible for a merge |
| `merge-file` | Guided documentation | [Git reference](https://git-scm.com/docs/git-merge-file) | Varies by options | Unverified | Run a three-way file merge |
| `merge-index` | Guided documentation | [Git reference](https://git-scm.com/docs/git-merge-index) | Varies by options | Unverified | Run a merge for files needing merging |
| `merge-one-file` | Guided documentation | [Git reference](https://git-scm.com/docs/git-merge-one-file) | Varies by options | Unverified | The standard helper program to use with git-merge-index |
| `merge-tree` | Guided documentation | [Git reference](https://git-scm.com/docs/git-merge-tree) | Varies by options | Unverified | Perform merge without touching index or working tree |
| `mergetool` | Guided documentation | [Git reference](https://git-scm.com/docs/git-mergetool) | Varies by options | Unverified | Run merge conflict resolution tools to resolve merge conflicts |
| `mktag` | Guided documentation | [Git reference](https://git-scm.com/docs/git-mktag) | Varies by options | Unverified | Creates a tag object with extra validation |
| `mktree` | Guided documentation | [Git reference](https://git-scm.com/docs/git-mktree) | Varies by options | Unverified | Build a tree-object from ls-tree formatted text |
| `modules` | Guided documentation | [Git reference](https://git-scm.com/docs/git-modules) | Varies by options | Unverified | Defining submodule properties |
| `multi-pack-index` | Guided documentation | [Git reference](https://git-scm.com/docs/git-multi-pack-index) | Varies by options | Unverified | Write and verify multi-pack-indexes |
| `mv` | Guided documentation | [Git reference](https://git-scm.com/docs/git-mv) | Varies by options | Unverified | Move or rename a file, a directory, or a symlink |
| `name-rev` | Guided documentation | [Git reference](https://git-scm.com/docs/git-name-rev) | Varies by options | Unverified | Find symbolic names for given revs |
| `notes` | Guided documentation | [Git reference](https://git-scm.com/docs/git-notes) | Varies by options | Unverified | Add or inspect object notes |
| `p4` | External | [Git reference](https://git-scm.com/docs/git-p4) | Varies by options | Unverified | Import from and submit to Perforce repositories |
| `pack-objects` | Guided documentation | [Git reference](https://git-scm.com/docs/git-pack-objects) | Varies by options | Unverified | Create a packed archive of objects |
| `pack-redundant` | Guided documentation | [Git reference](https://git-scm.com/docs/git-pack-redundant) | Varies by options | Unverified | Find redundant pack files |
| `pack-refs` | Guided documentation | [Git reference](https://git-scm.com/docs/git-pack-refs) | State or data changes | Unverified | Pack heads and tags for efficient repository access |
| `patch-id` | Guided documentation | [Git reference](https://git-scm.com/docs/git-patch-id) | Varies by options | Unverified | Compute unique IDs for patches |
| `protocol-capabilities` | Guided documentation | [Git reference](https://git-scm.com/docs/git-protocol-capabilities) | Varies by options | Unverified | Protocol v0 and v1 capabilities |
| `protocol-common` | Guided documentation | [Git reference](https://git-scm.com/docs/git-protocol-common) | Varies by options | Unverified | Things common to various protocols |
| `protocol-http` | Guided documentation | [Git reference](https://git-scm.com/docs/git-protocol-http) | Varies by options | Unverified | Git HTTP-based protocols |
| `protocol-pack` | Guided documentation | [Git reference](https://git-scm.com/docs/git-protocol-pack) | Varies by options | Unverified | How packs are transferred over-the-wire |
| `protocol-v2` | Guided documentation | [Git reference](https://git-scm.com/docs/git-protocol-v2) | Varies by options | Unverified | Git Wire Protocol, Version 2 |
| `prune` | Guided documentation | [Git reference](https://git-scm.com/docs/git-prune) | State or data changes | Unverified | Prune all unreachable objects from the object database |
| `prune-packed` | Guided documentation | [Git reference](https://git-scm.com/docs/git-prune-packed) | State or data changes | Unverified | Remove extra objects that are already in pack files |
| `pull` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Fetch from and integrate with another repository or a local branch |
| `push` | Native (supported flows) | DeKo Git workspace | Publishing | Unverified | Update remote refs along with associated objects |
| `quiltimport` | Guided documentation | [Git reference](https://git-scm.com/docs/git-quiltimport) | Varies by options | Unverified | Applies a quilt patchset onto the current branch |
| `range-diff` | Guided documentation | [Git reference](https://git-scm.com/docs/git-range-diff) | Varies by options | Unverified | Compare two commit ranges (e.g. two versions of a branch) |
| `read-tree` | Guided documentation | [Git reference](https://git-scm.com/docs/git-read-tree) | State or data changes | Unverified | Reads tree information into the index |
| `rebase` | Native (supported flows) | DeKo Git workspace | State or data changes | Unverified | Reapply commits on top of another base tip |
| `reflog` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Manage reflog information |
| `refs` | Guided documentation | [Git reference](https://git-scm.com/docs/git-refs) | Varies by options | Unverified | Low-level access to refs |
| `remote` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Manage set of tracked repositories |
| `repack` | Guided documentation | [Git reference](https://git-scm.com/docs/git-repack) | State or data changes | Unverified | Pack unpacked objects in a repository |
| `replace` | Guided documentation | [Git reference](https://git-scm.com/docs/git-replace) | State or data changes | Unverified | Create, list, delete refs to replace objects |
| `replay` | Guided documentation | [Git reference](https://git-scm.com/docs/git-replay) | Varies by options | Unverified | EXPERIMENTAL: Replay commits on a new base, works with bare repos too |
| `repo` | Guided documentation | [Git reference](https://git-scm.com/docs/git-repo) | Varies by options | Unverified | Retrieve information about the repository |
| `repository-layout` | Guided documentation | [Git reference](https://git-scm.com/docs/git-repository-layout) | Varies by options | Unverified | Git Repository Layout |
| `request-pull` | Guided documentation | [Git reference](https://git-scm.com/docs/git-request-pull) | Publishing | Unverified | Generates a summary of pending changes |
| `rerere` | Guided documentation | [Git reference](https://git-scm.com/docs/git-rerere) | Varies by options | Unverified | Reuse recorded resolution of conflicted merges |
| `reset` | Native (supported flows) | DeKo Git workspace | State or data changes | Repository fixture includes this area | Set `HEAD` or the index to a known state |
| `restore` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | Restore working tree files |
| `rev-list` | Guided documentation | [Git reference](https://git-scm.com/docs/git-rev-list) | Varies by options | Unverified | Lists commit objects in reverse chronological order |
| `rev-parse` | Guided documentation | [Git reference](https://git-scm.com/docs/git-rev-parse) | Varies by options | Unverified | Pick out and massage parameters |
| `revert` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Revert some existing commits |
| `revisions` | Guided documentation | [Git reference](https://git-scm.com/docs/git-revisions) | Varies by options | Unverified | Specifying revisions and ranges for Git |
| `rm` | Guided documentation | [Git reference](https://git-scm.com/docs/git-rm) | State or data changes | Unverified | Remove files from the working tree and from the index |
| `scalar` | External | [Git reference](https://git-scm.com/docs/git-scalar) | Varies by options | Unverified | A tool for managing large Git repositories |
| `send-email` | External | [Git reference](https://git-scm.com/docs/git-send-email) | Publishing | Unverified | Send a collection of patches as emails |
| `send-pack` | Guided documentation | [Git reference](https://git-scm.com/docs/git-send-pack) | Publishing | Unverified | Push objects over Git protocol to another repository |
| `sh-i18n` | Guided documentation | [Git reference](https://git-scm.com/docs/git-sh-i18n) | Varies by options | Unverified | Git's i18n setup code for shell scripts |
| `sh-setup` | Guided documentation | [Git reference](https://git-scm.com/docs/git-sh-setup) | Varies by options | Unverified | Common Git shell script setup code |
| `shortlog` | Guided documentation | [Git reference](https://git-scm.com/docs/git-shortlog) | Varies by options | Unverified | Summarize `git log` output |
| `show` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Show various types of objects |
| `show-branch` | Guided documentation | [Git reference](https://git-scm.com/docs/git-show-branch) | Varies by options | Unverified | Show branches and their commits |
| `show-index` | Guided documentation | [Git reference](https://git-scm.com/docs/git-show-index) | Varies by options | Unverified | Show packed archive index |
| `show-ref` | Guided documentation | [Git reference](https://git-scm.com/docs/git-show-ref) | Varies by options | Unverified | List references in a local repository |
| `sparse-checkout` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Reduce your working tree to a subset of tracked files |
| `stash` | Native (supported flows) | DeKo Git workspace | State or data changes | Unverified | Stash the changes in a dirty working directory away |
| `status` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | Show the working tree status |
| `stripspace` | Guided documentation | [Git reference](https://git-scm.com/docs/git-stripspace) | Varies by options | Unverified | Remove unnecessary whitespace |
| `submodule` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Initialize, update or inspect submodules |
| `survey` | Guided documentation | [Git reference](https://git-scm.com/docs/git-survey) | Varies by options | Unverified | EXPERIMENTAL: Measure various repository dimensions of scale |
| `svn` | External | [Git reference](https://git-scm.com/docs/git-svn) | Varies by options | Unverified | Bidirectional operation between a Subversion repository and Git |
| `switch` | Native (supported flows) | DeKo Git workspace | Varies by options | Repository fixture includes this area | Switch branches |
| `symbolic-ref` | Guided documentation | [Git reference](https://git-scm.com/docs/git-symbolic-ref) | Varies by options | Unverified | Read, modify and delete symbolic refs |
| `tag` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Create, list, delete or verify tags |
| `unpack-file` | Guided documentation | [Git reference](https://git-scm.com/docs/git-unpack-file) | Varies by options | Unverified | Creates a temporary file with a blob's contents |
| `unpack-objects` | Guided documentation | [Git reference](https://git-scm.com/docs/git-unpack-objects) | Varies by options | Unverified | Unpack objects from a packed archive |
| `update-index` | Guided documentation | [Git reference](https://git-scm.com/docs/git-update-index) | State or data changes | Unverified | Register file contents in the working tree to the index |
| `update-ref` | Guided documentation | [Git reference](https://git-scm.com/docs/git-update-ref) | State or data changes | Unverified | Update the object name stored in a ref safely |
| `update-server-info` | Guided documentation | [Git reference](https://git-scm.com/docs/git-update-server-info) | Varies by options | Unverified | Update auxiliary info file to help dumb servers |
| `url-parse` | Guided documentation | [Git reference](https://git-scm.com/docs/git-url-parse) | Varies by options | Unverified | Parse and extract git URL components |
| `var` | Guided documentation | [Git reference](https://git-scm.com/docs/git-var) | Varies by options | Unverified | Show a Git logical variable |
| `verify-commit` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Check the GPG signature of commits |
| `verify-pack` | Guided documentation | [Git reference](https://git-scm.com/docs/git-verify-pack) | Varies by options | Unverified | Validate packed Git archive files |
| `verify-tag` | Native (supported flows) | DeKo Git workspace | Varies by options | Unverified | Check the GPG signature of tags |
| `version` | Guided documentation | [Git reference](https://git-scm.com/docs/git-version) | Varies by options | Unverified | Display version information about Git |
| `whatchanged` | Guided documentation | [Git reference](https://git-scm.com/docs/git-whatchanged) | Varies by options | Unverified | Show logs with differences each commit introduces |
| `worktree` | Native (supported flows) | DeKo Git workspace | State or data changes | Unverified | Manage multiple working trees |
| `write-tree` | Guided documentation | [Git reference](https://git-scm.com/docs/git-write-tree) | Varies by options | Unverified | Create a tree object from the current index |
