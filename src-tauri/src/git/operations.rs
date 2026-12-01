use super::{error, exec, git_url, redact, simple, Result};
use serde::{Deserialize, Serialize};
use std::{
    path::{Component, Path, PathBuf},
    sync::atomic::AtomicBool,
};

#[derive(Clone, Copy, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Kind {
    History,
    Refs,
    Remotes,
    Diff,
    Image,
    CommitInfo,
    Compare,
    FileHistory,
    Blame,
    Conflict,
    Stashes,
    Tags,
    Reflog,
    Worktrees,
    Submodules,
    Objects,
    Identity,
    SparseList,
    Lfs,
    CheckIgnore,
    VerifyCommit,
    VerifyTag,
    Outgoing,
    Config,
    Graph,
    Stage,
    Unstage,
    StageHunk,
    RestoreHunk,
    Commit,
    SetIdentity,
    Branch,
    Switch,
    Track,
    RenameBranch,
    DeleteBranch,
    Upstream,
    Merge,
    Rebase,
    CherryPick,
    Revert,
    Reset,
    Continue,
    Abort,
    Restore,
    Resolve,
    MoveFile,
    RemoveFile,
    Stash,
    ApplyStash,
    DropStash,
    BranchStash,
    Tag,
    PushTag,
    AddRemote,
    EditRemote,
    RenameRemote,
    RemoveRemote,
    Fetch,
    Pull,
    Push,
    DeleteRemoteBranch,
    Sync,
    SetConfig,
    WriteRules,
    ApplyPatch,
    ExportPatch,
    Archive,
    Bundle,
    VerifyBundle,
    Worktree,
    MoveWorktree,
    RemoveWorktree,
    LockWorktree,
    UpdateSubmodules,
    AddSubmodule,
    Sparse,
    VerifyObjects,
    Maintenance,
    BisectStart,
    BisectMark,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Request {
    pub kind: Kind,
    #[serde(default)]
    pub a: String,
    #[serde(default)]
    pub b: String,
    #[serde(default)]
    pub text: String,
    #[serde(default)]
    pub paths: Vec<String>,
    #[serde(default)]
    pub index: usize,
    #[serde(default)]
    pub checked: bool,
    #[serde(default)]
    pub confirmed: bool,
}

#[derive(Serialize)]
pub struct Reply {
    pub text: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub before: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub after: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub base: Option<String>,
}
impl Reply {
    fn text(text: String) -> Self {
        Self {
            text,
            before: None,
            after: None,
            base: None,
        }
    }
}

impl Request {
    pub fn reading(&self) -> bool {
        use Kind::*;
        matches!(
            self.kind,
            History
                | Refs
                | Remotes
                | Diff
                | Image
                | CommitInfo
                | Compare
                | FileHistory
                | Blame
                | Conflict
                | Stashes
                | Tags
                | Reflog
                | Worktrees
                | Submodules
                | Objects
                | Identity
                | SparseList
                | Lfs
                | CheckIgnore
                | VerifyCommit
                | VerifyTag
                | Outgoing
                | Config
                | Graph
                | VerifyObjects
                | VerifyBundle
        ) || matches!(self.kind, ApplyPatch) && self.checked
    }
    fn confirmation(&self) -> bool {
        !self.reading() && !matches!(self.kind, Kind::Stage | Kind::Unstage | Kind::StageHunk)
    }
    pub fn label(&self) -> String {
        serde_json::to_value(&self.kind)
            .ok()
            .and_then(|v| v.as_str().map(str::to_owned))
            .unwrap_or_default()
    }
}

pub(crate) fn relative(path: &str) -> Result<&str> {
    if path.is_empty() || path.contains(['\0','\\']) || Path::new(path).components().any(|part| {
        !matches!(part, Component::Normal(name) if !name.to_string_lossy().eq_ignore_ascii_case(".git") && name.to_string_lossy() != ".")
    }) {
        return Err(error("path", "Choose a path inside this worktree."));
    }
    Ok(path)
}
fn paths(values: &[String]) -> Result<Vec<&str>> {
    if values.is_empty() || values.len() > 10_000 {
        return Err(error("paths", "Choose between one and 10,000 paths."));
    }
    values.iter().map(|path| relative(path)).collect()
}
fn name(value: &str) -> Result<&str> {
    if value.is_empty()
        || value.starts_with('-')
        || value.len() > 255
        || value.contains(char::is_control)
        || value.contains(char::is_whitespace)
        || value.contains([':', '~', '^', '?', '*', '[', '\\', '@'])
    {
        return Err(error("ref", "Choose a valid Git name."));
    }
    Ok(value)
}
pub fn branch_name(value: &str) -> Result<&str> {
    name(value)?;
    simple(None, &["check-ref-format", "--branch", value])?;
    Ok(value)
}
fn remote(value: &str) -> Result<&str> {
    name(value)?;
    if !value
        .bytes()
        .all(|c| c.is_ascii_alphanumeric() || b".-_".contains(&c))
    {
        return Err(error(
            "remote",
            "Use letters, numbers, dots, dashes or underscores in the online copy name.",
        ));
    }
    Ok(value)
}
fn oid(value: &str) -> Result<&str> {
    if !matches!(value.len(), 40 | 64) || !value.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err(error("oid", "Choose a full commit ID from History."));
    }
    Ok(value)
}
fn absolute(path: &str) -> Result<&str> {
    if !Path::new(path).is_absolute() || path.contains('\0') {
        return Err(error("path", "Choose an absolute local path."));
    }
    Ok(path)
}
pub(crate) fn secure_path(root: &Path, path: &str) -> Result<PathBuf> {
    let root = root
        .canonicalize()
        .map_err(|e| error("path", e.to_string()))?;
    let mut full = root.clone();
    for part in Path::new(relative(path)?).components() {
        full.push(part);
        match std::fs::symlink_metadata(&full) {
            Ok(info)
                if info.file_type().is_symlink()
                    || full
                        .canonicalize()
                        .is_ok_and(|resolved| !resolved.starts_with(&root)) =>
            {
                return Err(error(
                    "path",
                    "File previews and edits do not follow links outside the worktree.",
                ))
            }
            Ok(_) => {}
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {}
            Err(e) => return Err(error("path", e.to_string())),
        }
    }
    Ok(full)
}
fn read_text(root: &Path, path: &str) -> Result<Option<String>> {
    use std::io::Read;
    let path = secure_path(root, path)?;
    if !path.is_file() {
        return Ok(None);
    }
    let mut bytes = Vec::new();
    std::fs::File::open(path)
        .and_then(|file| file.take(1024 * 1024 + 1).read_to_end(&mut bytes))
        .map_err(|e| error("file", e.to_string()))?;
    Ok(if bytes.len() > 1024 * 1024 || bytes.contains(&0) {
        None
    } else {
        String::from_utf8(bytes).ok()
    })
}
fn write_text(root: &Path, path: &str, content: &str) -> Result<()> {
    if content.len() > 1024 * 1024 {
        return Err(error("file", "Text exceeds the 1 MiB edit limit."));
    }
    std::fs::write(secure_path(root, path)?, content).map_err(|e| error("file", e.to_string()))
}
fn blob(root: &Path, spec: &str, cancel: &AtomicBool) -> Option<String> {
    let size = exec(Some(root), ["cat-file", "-s", spec], None, cancel, false)
        .ok()?
        .checked()
        .ok()?;
    if size.trim().parse::<usize>().ok()? > 1024 * 1024 {
        return None;
    }
    let content = exec(Some(root), ["cat-file", "blob", spec], None, cancel, false)
        .ok()?
        .checked()
        .ok()?;
    (!content.contains('\0')).then_some(content)
}
fn diff(root: &Path, path: &str, staged: bool, cancel: &AtomicBool) -> Result<String> {
    let mut args = vec![
        "diff",
        "--no-ext-diff",
        "--no-textconv",
        "--no-color",
        "--no-renames",
    ];
    if staged {
        args.push("--cached");
    }
    args.extend(["--", relative(path)?]);
    exec(Some(root), args, None, cancel, false)?.checked()
}
fn patch_slice(patch: &str, index: usize) -> Result<String> {
    let mut starts: Vec<usize> = patch
        .match_indices("\n@@ ")
        .map(|(pos, _)| pos + 1)
        .collect();
    let first = starts
        .first()
        .copied()
        .ok_or_else(|| error("hunk", "This change has no selectable text sections."))?;
    starts.push(patch.len());
    let range = starts
        .get(index..)
        .and_then(|positions| positions.get(..2))
        .ok_or_else(|| error("hunk", "Refresh the file changes."))?;
    let prefix = &patch[..first];
    if prefix.contains("\nnew file mode ") || prefix.contains("\ndeleted file mode ") {
        return Err(error(
            "hunk",
            "Select the full file for additions or deletions.",
        ));
    }
    Ok(format!("{prefix}{}", &patch[range[0]..range[1]]))
}
fn output_destination(file: &str) -> Result<&str> {
    absolute(file)?;
    if Path::new(file).exists() {
        return Err(error(
            "file",
            "Choose a new file. Exports do not replace existing files.",
        ));
    }
    Ok(file)
}
fn text_length(s: &str, maximum: usize) -> Result<()> {
    if s.len() > maximum || s.contains('\0') {
        return Err(error("text", "Reduce the length of the text."));
    }
    Ok(())
}

fn sequence(s: &str) -> Result<&str> {
    match s {
        "merge" | "rebase" | "cherry-pick" | "revert" | "am" => Ok(s),
        _ => Err(error(
            "sequence",
            "Select an operation currently in progress.",
        )),
    }
}

pub fn operate(root: &Path, request: Request, cancel: &AtomicBool) -> Result<Reply> {
    operate_authenticated(root, request, cancel, None)
}

pub(crate) fn operate_authenticated(
    root: &Path,
    request: Request,
    cancel: &AtomicBool,
    github_token: Option<&str>,
) -> Result<Reply> {
    use Kind::*;
    if request.confirmation() && !request.confirmed {
        return Err(error(
            "confirmation",
            "Review the effect and confirm first.",
        ));
    }
    let Request {
        kind,
        a,
        b,
        text,
        paths: selected,
        index,
        checked,
        ..
    } = request;
    let (a, b, text) = (a.as_str(), b.as_str(), text.as_str());
    let raw = |args: &[&str]| exec(Some(root), args, None, cancel, false)?.checked();
    let run = |args: &[&str]| raw(args).map(Reply::text);
    let network = |args: &[&str]| {
        super::exec_authenticated(Some(root), args, None, cancel, true, github_token)?
            .checked()
            .map(|s| Reply::text(redact(&s)))
    };
    let patch = |args: &[&str], data: String| {
        exec(Some(root), args, Some(data.into_bytes()), cancel, false)?
            .checked()
            .map(Reply::text)
    };
    let reference = |s| if s == "HEAD" { Ok(s) } else { name(s) };
    let stash = format!("stash@{{{index}}}");
    match kind {
        History => {
            text_length(a, 512)?;
            let skip = format!("--skip={index}");
            let grep = format!("--grep={a}");
            let mut args = vec![
                "log",
                "--all",
                "--topo-order",
                "-n",
                "100",
                &skip,
                "-z",
                "--encoding=UTF-8",
                "--format=%H%x00%P%x00%an%x00%aI%x00%D%x00%s",
                "--no-show-signature",
            ];
            if raw(&["rev-parse", "--verify", "HEAD"]).is_ok() {
                args.push("HEAD");
            }
            if !a.is_empty() {
                args.extend(["--regexp-ignore-case", "--fixed-strings", &grep]);
            }
            run(&args)
        }
        Refs => run(&[
            "for-each-ref",
            "--format=%(refname)%09%(objectname)%09%(upstream:short)%09%(HEAD)",
            "refs/heads/",
            "refs/remotes/",
        ]),
        Remotes => Ok(Reply::text(redact(&raw(&["remote", "-v"])?))),
        Diff => {
            relative(a)?;
            let cached = blob(root, &format!(":{a}"), cancel);
            let (before, after) = if checked {
                (blob(root, &format!("HEAD:{a}"), cancel), cached)
            } else {
                (cached, read_text(root, a)?)
            };
            Ok(Reply {
                before,
                after,
                base: None,
                text: diff(root, a, checked, cancel)?,
            })
        }
        Image => Ok(Reply::text(
            super::preview::image(&secure_path(root, a)?)?.unwrap_or_default(),
        )),
        Conflict => {
            relative(a)?;
            let stage = |number| blob(root, &format!(":{number}:{a}"), cancel);
            Ok(Reply {
                base: stage(1),
                before: stage(2),
                after: stage(3),
                text: read_text(root, a)?.unwrap_or_default(),
            })
        }
        CommitInfo => run(&[
            "show",
            "--no-ext-diff",
            "--no-textconv",
            "--no-color",
            "--format=fuller",
            "--stat",
            "--patch",
            oid(a)?,
            "--",
        ]),
        Compare => run(&[
            "diff",
            "--no-ext-diff",
            "--no-textconv",
            "--no-color",
            "--stat",
            "--patch",
            reference(a)?,
            reference(b)?,
            "--",
        ]),
        FileHistory => run(&[
            "log",
            "-100",
            "--follow",
            "--format=%h %aI %an %s",
            "--",
            relative(a)?,
        ]),
        Blame => run(&["blame", "--date=short", "--", relative(a)?]),
        Stashes => run(&["stash", "list", "--date=iso-strict"]),
        Tags => run(&[
            "for-each-ref",
            "--format=%(refname:short)%09%(objecttype)%09%(subject)",
            "refs/tags/",
        ]),
        Reflog => run(&["reflog", "-100", "--date=iso-strict"]),
        Worktrees => run(&["worktree", "list", "--porcelain"]),
        Submodules => Ok(Reply::text(redact(&raw(&["submodule", "status"])?))),
        Objects => run(&["count-objects", "-vH"]),
        Identity => {
            let entry = |key| raw(&["config", "--show-origin", "--get", key]).unwrap_or_default();
            Ok(Reply::text(format!(
                "{}{}",
                entry("user.name"),
                entry("user.email")
            )))
        }
        SparseList => run(&["sparse-checkout", "list"]),
        Lfs => run(&["lfs", "ls-files"]),
        CheckIgnore => {
            let output = exec(
                Some(root),
                ["check-ignore", "-v", "--", relative(a)?],
                None,
                cancel,
                false,
            )?;
            if !output.ok && output.stdout.is_empty() && output.stderr.is_empty() {
                return Ok(Reply::text(String::new()));
            }
            output.checked().map(Reply::text)
        }
        VerifyCommit | VerifyTag => {
            let args = if matches!(kind, VerifyCommit) {
                ["verify-commit", oid(a)?]
            } else {
                ["verify-tag", name(a)?]
            };
            let output = exec(Some(root), args, None, cancel, false)?;
            if output.ok {
                Ok(Reply::text(redact(&output.stderr)))
            } else {
                output.checked().map(Reply::text)
            }
        }
        Outgoing => run(&[
            "log",
            "-100",
            "--format=%h %s",
            "HEAD",
            "--not",
            &format!("--remotes={}", remote(a)?),
        ]),
        Config => {
            let output = exec(Some(root), ["config", "--show-scope", "--show-origin", "--get-regexp",
                "^(user\\.(name|email)|core\\.(autocrlf|eol|filemode)|pull\\.(ff|rebase)|init\\.defaultbranch|commit\\.gpgsign)$"], None, cancel, false)?;
            if !output.ok && output.stderr.is_empty() {
                return Ok(Reply::text(String::new()));
            }
            output.checked().map(Reply::text)
        }
        Graph => run(&[
            "log",
            "--all",
            "--graph",
            "--decorate",
            "--oneline",
            "-120",
            "--no-color",
        ]),
        Stage | Unstage => {
            let mut args = if matches!(kind, Stage) {
                vec!["add", "--"]
            } else {
                vec!["reset", "-q", "--"]
            };
            args.extend(paths(&selected)?);
            run(&args)
        }
        StageHunk | RestoreHunk => {
            let mut args = vec!["apply", "--recount", "--"];
            if matches!(kind, StageHunk) {
                args.insert(1, "--cached");
            }
            if checked || matches!(kind, RestoreHunk) {
                args.insert(1, "--reverse");
            }
            patch(&args, patch_slice(&diff(root, a, checked, cancel)?, index)?)
        }
        Commit => {
            text_length(a, 300)?;
            text_length(text, 100_000)?;
            if a.trim().is_empty() || a.contains(['\r', '\n']) {
                return Err(error("message", "Enter a one-line summary."));
            }
            let mut args = vec!["commit", "-m", a.trim()];
            if !text.trim().is_empty() {
                args.extend(["-m", text.trim()]);
            }
            run(&args)
        }
        SetIdentity => {
            if a.trim().is_empty()
                || a.contains(['\r', '\n', '\0', '<', '>'])
                || !b.split_once('@').is_some_and(|(local, domain)| {
                    !local.is_empty() && domain.contains('.') && !domain.contains('@')
                })
                || b.contains(char::is_whitespace)
                || b.contains(['<', '>', '\0'])
            {
                return Err(error(
                    "identity",
                    "Enter an author name and a valid email address.",
                ));
            }
            raw(&["config", "--local", "--", "user.name", a])?;
            run(&["config", "--local", "--", "user.email", b])
        }
        Branch => {
            branch_name(a)?;
            if checked && b.is_empty() {
                return run(&["switch", "-c", a]);
            }
            let source = if b.is_empty() { "HEAD" } else { reference(b)? };
            if checked {
                run(&["switch", "-c", a, source])
            } else {
                run(&["branch", "--", a, source])
            }
        }
        Switch => {
            let full = format!("refs/heads/{}", branch_name(a)?);
            raw(&["show-ref", "--verify", &full])?;
            run(&["switch", "--no-guess", "--", a])
        }
        Track => run(&["switch", "--track", "-c", branch_name(a)?, reference(b)?]),
        RenameBranch => run(&["branch", "-m", "--", branch_name(a)?, branch_name(b)?]),
        DeleteBranch => run(&["branch", "-d", "--", branch_name(a)?]),
        Upstream => run(&[
            "branch",
            "--set-upstream-to",
            reference(b)?,
            "--",
            branch_name(a)?,
        ]),
        Merge => run(&["merge", "--no-edit", "--", reference(a)?]),
        Rebase => run(&["rebase", "--", reference(a)?]),
        CherryPick => {
            let mut args = vec!["cherry-pick"];
            if selected.is_empty() {
                args.push(oid(a)?);
            } else if selected.len() <= 100 {
                args.extend(
                    selected
                        .iter()
                        .map(|id| oid(id))
                        .collect::<Result<Vec<_>>>()?,
                );
            } else {
                return Err(error("limit", "Choose up to 100 versions."));
            }
            run(&args)
        }
        Revert => {
            let mut args = vec!["revert", "--no-edit"];
            if !b.is_empty() {
                if !b.parse::<u8>().is_ok_and(|n| n > 0) {
                    return Err(error("parent", "Enter a merge parent number."));
                }
                args.extend(["-m", b]);
            }
            args.push(oid(a)?);
            run(&args)
        }
        Reset => {
            oid(a)?;
            let flag = match b {
                "soft" => "--soft",
                "mixed" => "--mixed",
                "hard" => "--hard",
                _ => return Err(error("reset", "Choose a reset mode.")),
            };
            let current = raw(&["rev-parse", "--verify", "HEAD"])?;
            let backup = format!("refs/deko/recovery/{}", current.trim());
            raw(&["update-ref", &backup, current.trim()])?;
            let result = raw(&["reset", flag, a, "--"])?;
            Ok(Reply::text(format!("{result}\nRecovery ref {backup}")))
        }
        Continue | Abort => run(&[
            sequence(a)?,
            if matches!(kind, Continue) {
                "--continue"
            } else {
                "--abort"
            },
        ]),
        Restore => run(&["restore", "--worktree", "--", relative(a)?]),
        Resolve => {
            let path = relative(a)?;
            if raw(&["ls-files", "--unmerged", "-z", "--", path])?.is_empty() {
                return Err(error("conflict", "This file no longer has a conflict."));
            }
            match b {
                "ours" => {
                    raw(&["checkout", "--ours", "--", path])?;
                }
                "theirs" => {
                    raw(&["checkout", "--theirs", "--", path])?;
                }
                "edit" => write_text(root, path, text)?,
                _ => {
                    return Err(error(
                        "conflict",
                        "Choose one side or save your edited result.",
                    ))
                }
            }
            run(&["add", "--", path])
        }
        MoveFile => run(&["mv", "--", relative(a)?, relative(b)?]),
        RemoveFile => {
            let mut args = vec!["rm"];
            if checked {
                args.push("--cached");
            }
            args.extend(["--", relative(a)?]);
            run(&args)
        }
        Stash => {
            let mut args = vec!["stash", "push"];
            if checked {
                args.push("-u");
            }
            if !a.is_empty() {
                args.extend(["-m", a]);
            }
            run(&args)
        }
        ApplyStash => run(&["stash", if checked { "pop" } else { "apply" }, &stash]),
        DropStash => run(&["stash", "drop", &stash]),
        BranchStash => run(&["stash", "branch", branch_name(a)?, &stash]),
        Tag => {
            let mut args = vec!["tag"];
            if checked {
                args.extend(["-s", "-m", text]);
            } else if !text.is_empty() {
                args.extend(["-a", "-m", text]);
            }
            args.extend(["--", name(a)?, reference(b)?]);
            run(&args)
        }
        PushTag => network(&["push", "--", remote(a)?, &format!("refs/tags/{}", name(b)?)]),
        AddRemote => run(&["remote", "add", "--", remote(a)?, git_url(b)?]),
        EditRemote => {
            let mut args = vec!["remote", "set-url"];
            if checked {
                args.push("--push");
            }
            args.extend(["--", remote(a)?, git_url(b)?]);
            run(&args)
        }
        RenameRemote => run(&["remote", "rename", "--", remote(a)?, remote(b)?]),
        RemoveRemote => run(&["remote", "remove", "--", remote(a)?]),
        Fetch => network(&["fetch", "--no-recurse-submodules", "--", remote(a)?]),
        Pull => network(&[
            "pull",
            "--ff-only",
            "--no-rebase",
            "--no-recurse-submodules",
            "--",
            remote(a)?,
            branch_name(b)?,
        ]),
        Push => {
            let branch = raw(&["symbolic-ref", "--short", "HEAD"])?;
            let refspec = format!("HEAD:refs/heads/{}", branch_name(branch.trim())?);
            let mut args = vec!["push", "--no-follow-tags", "--recurse-submodules=no"];
            if checked {
                args.push("--set-upstream");
            }
            args.extend(["--", remote(a)?, &refspec]);
            network(&args)
        }
        Sync => {
            let remote = remote(a)?;
            let branch = branch_name(b)?;
            let target = format!("refs/remotes/{remote}/{branch}");
            let upstream = raw(&["rev-parse", "--symbolic-full-name", "@{upstream}"])?;
            if upstream.trim() != target {
                return Err(error(
                    "upstream",
                    "The selected online work path is no longer your upstream.",
                ));
            }
            network(&["fetch", "--no-recurse-submodules", "--", remote])?;
            raw(&["merge", "--ff-only", "--", &target])?;
            let refspec = format!("HEAD:refs/heads/{branch}");
            network(&[
                "push",
                "--no-follow-tags",
                "--recurse-submodules=no",
                "--",
                remote,
                &refspec,
            ])
        }
        DeleteRemoteBranch => network(&["push", "--delete", "--", remote(a)?, branch_name(b)?]),
        SetConfig => {
            if ![
                "core.autocrlf",
                "core.eol",
                "pull.ff",
                "pull.rebase",
                "commit.gpgsign",
                "init.defaultBranch",
            ]
            .contains(&a)
                || b.len() > 100
                || b.contains(char::is_control)
            {
                return Err(error(
                    "config",
                    "Choose a supported configuration key and value.",
                ));
            }
            run(&["config", "--local", "--", a, b])
        }
        WriteRules => {
            write_text(
                root,
                if checked {
                    ".gitattributes"
                } else {
                    ".gitignore"
                },
                text,
            )?;
            Ok(Reply::text(String::new()))
        }
        ApplyPatch => {
            let mut args = vec!["apply"];
            if checked {
                args.push("--check");
            }
            args.extend(["--", absolute(a)?]);
            run(&args)
        }
        ExportPatch => {
            use std::io::Write;
            let data = raw(&["format-patch", "-1", "--stdout", oid(a)?, "--"])?;
            let mut file = std::fs::OpenOptions::new()
                .write(true)
                .create_new(true)
                .open(absolute(b)?)
                .map_err(|e| error("file", e.to_string()))?;
            file.write_all(data.as_bytes())
                .map_err(|e| error("file", e.to_string()))?;
            Ok(Reply::text(String::new()))
        }
        Archive => run(&[
            "archive",
            "--format",
            if b.ends_with(".tar") { "tar" } else { "zip" },
            "--output",
            output_destination(b)?,
            reference(a)?,
        ]),
        Bundle => network(&["bundle", "create", output_destination(a)?, "--all"]),
        VerifyBundle => run(&["bundle", "verify", absolute(a)?]),
        Worktree => run(&["worktree", "add", "--", absolute(a)?, branch_name(b)?]),
        MoveWorktree => run(&["worktree", "move", "--", absolute(a)?, absolute(b)?]),
        RemoveWorktree => run(&["worktree", "remove", "--", absolute(a)?]),
        LockWorktree => run(&[
            "worktree",
            if checked { "unlock" } else { "lock" },
            "--",
            absolute(a)?,
        ]),
        UpdateSubmodules => {
            if checked {
                run(&["submodule", "sync"])
            } else {
                network(&["submodule", "update", "--init", "--checkout"])
            }
        }
        AddSubmodule => network(&["submodule", "add", "--", git_url(a)?, relative(b)?]),
        Sparse => {
            if checked {
                return run(&["sparse-checkout", "disable"]);
            }
            let dirs: Vec<_> = a
                .lines()
                .filter(|p| !p.is_empty())
                .map(str::to_owned)
                .collect();
            let mut args = vec!["sparse-checkout", "set", "--cone", "--"];
            args.extend(paths(&dirs)?);
            run(&args)
        }
        VerifyObjects => network(&["fsck", "--no-progress"]),
        Maintenance => network(&["maintenance", "run", "--task=commit-graph"]),
        BisectStart => run(&["bisect", "start", reference(b)?, reference(a)?, "--"]),
        BisectMark => {
            if !["good", "bad", "skip", "reset"].contains(&a) {
                return Err(error("bisect", "Choose good, bad, skip or reset."));
            }
            run(&["bisect", a])
        }
    }
}
