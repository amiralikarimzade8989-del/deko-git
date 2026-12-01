mod preview;
mod status;
use serde::Serialize;
pub use status::{parse_status, Snapshot};
use std::{
    ffi::{OsStr, OsString},
    io::{Read, Write},
    path::{Path, PathBuf},
    process::{Command, Stdio},
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc, OnceLock,
    },
    thread,
    time::{Duration, Instant},
};

const OUTPUT_LIMIT: usize = 8 * 1024 * 1024;
pub type Result<T> = std::result::Result<T, Failure>;

#[derive(Clone, Debug, Serialize)]
pub struct Failure {
    pub code: &'static str,
    pub message: String,
}

pub fn error(code: &'static str, message: impl Into<String>) -> Failure {
    Failure {
        code,
        message: message.into(),
    }
}

pub fn redact(input: &str) -> String {
    let mut result = input.to_owned();
    for word in input.split_whitespace() {
        let secret = word.contains("://") && word.contains('@')
            || [
                "ghp_",
                "gho_",
                "ghu_",
                "ghs_",
                "github_pat_",
                "glpat-",
                "Bearer ",
            ]
            .iter()
            .any(|prefix| word.contains(prefix));
        if secret {
            result = result.replace(word, "[redacted]");
        }
    }
    result
}

pub fn executable() -> Result<&'static Path> {
    static GIT: OnceLock<PathBuf> = OnceLock::new();
    if let Some(path) = GIT.get() {
        return Ok(path);
    }
    let path = which::which_all("git")
        .ok()
        .and_then(|mut paths| {
            paths.find(|path| {
                path.is_absolute()
                    && path.extension().map_or(cfg!(not(windows)), |ext| {
                        cfg!(not(windows)) || ext.eq_ignore_ascii_case("exe")
                    })
            })
        })
        .ok_or_else(|| error("missing_git", "Install Git and restart DeKo Git."))?;
    let _ = GIT.set(path);
    Ok(GIT.get().expect("Git path initialized"))
}

pub struct Output {
    pub ok: bool,
    pub stdout: String,
    pub stderr: String,
}
impl Output {
    pub fn checked(self) -> Result<String> {
        if self.ok {
            return Ok(self.stdout);
        }
        let lower = self.stderr.to_ascii_lowercase();
        let code = if lower.contains("not a git repository") {
            "not_repository"
        } else if lower.contains("dubious ownership") {
            "ownership"
        } else if lower.contains("authentication")
            || lower.contains("could not read username")
            || lower.contains("publickey")
        {
            "authentication"
        } else if lower.contains("could not resolve") || lower.contains("failed to connect") {
            "network"
        } else if lower.contains("conflict") || lower.contains("unmerged") {
            "conflict"
        } else if lower.contains("identity unknown") || lower.contains("auto-detect email") {
            "identity"
        } else if lower.contains("permission denied") || lower.contains("access denied") {
            "permissions"
        } else if lower.contains("no space left") {
            "disk"
        } else {
            "git"
        };
        let message = if self.stderr.trim().is_empty() {
            self.stdout.trim()
        } else {
            self.stderr.trim()
        };
        Err(error(
            code,
            if message.is_empty() {
                "Git could not complete this operation.".into()
            } else {
                redact(message)
            },
        ))
    }
}

fn capture(pipe: impl Read, overflow: Arc<AtomicBool>) -> std::io::Result<Vec<u8>> {
    let mut bytes = Vec::new();
    let mut pipe = pipe.take(OUTPUT_LIMIT as u64 + 1);
    pipe.read_to_end(&mut bytes)?;
    if bytes.len() > OUTPUT_LIMIT {
        overflow.store(true, Ordering::Relaxed);
    }
    Ok(bytes)
}

pub fn exec(
    root: Option<&Path>,
    args: impl IntoIterator<Item = impl AsRef<OsStr>>,
    input: Option<Vec<u8>>,
    cancel: &AtomicBool,
    long: bool,
) -> Result<Output> {
    exec_authenticated(root, args, input, cancel, long, None)
}

pub(crate) fn exec_authenticated(
    root: Option<&Path>,
    args: impl IntoIterator<Item = impl AsRef<OsStr>>,
    input: Option<Vec<u8>>,
    cancel: &AtomicBool,
    long: bool,
    token: Option<&str>,
) -> Result<Output> {
    let mut command = Command::new(executable()?);
    let args: Vec<OsString> = args.into_iter().map(|a| a.as_ref().into()).collect();
    if let Some(path) = root {
        command.current_dir(path);
    }
    for (key, _) in std::env::vars_os() {
        let name = key.to_string_lossy().to_ascii_uppercase();
        if name.starts_with("GIT_") || name.starts_with("GCM_") {
            command.env_remove(key);
        }
    }
    command.env_remove("DEKO_GIT_AUTHORIZATION");
    if let Some(token) = token {
        use base64::{engine::general_purpose::STANDARD, Engine};
        let encoded = STANDARD.encode(format!("x-access-token:{token}"));
        command
            .arg("--config-env=http.https://github.com/.extraHeader=DEKO_GIT_AUTHORIZATION")
            .args([
                "-c",
                "http.https://github.com/.followRedirects=false",
                "-c",
                "http.https://github.com/.sslVerify=true",
            ])
            .env(
                "DEKO_GIT_AUTHORIZATION",
                format!("Authorization: Basic {encoded}"),
            );
    }
    command
        .args([
            "--no-pager",
            "--literal-pathspecs",
            "-c",
            "core.fsmonitor=false",
            "-c",
            "core.hooksPath=/dev/null",
            "-c",
            "protocol.ext.allow=never",
            "-c",
            "protocol.file.allow=never",
            "-c",
            "protocol.allow=never",
            "-c",
            "protocol.https.allow=always",
            "-c",
            "protocol.ssh.allow=always",
            "-c",
            "maintenance.auto=false",
            "-c",
            "gc.auto=0",
        ])
        .args(args)
        .env("LC_ALL", "C")
        .env("LANG", "C")
        .env("GIT_TERMINAL_PROMPT", "0")
        .env("GIT_EDITOR", "true")
        .env("GIT_SEQUENCE_EDITOR", "true")
        .env("GIT_OPTIONAL_LOCKS", "0")
        .env("GIT_NO_REPLACE_OBJECTS", "1")
        .stdin(if input.is_some() {
            Stdio::piped()
        } else {
            Stdio::null()
        })
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }
    let mut child = command.spawn().map_err(|e| error("spawn", e.to_string()))?;
    if let (Some(mut pipe), Some(input)) = (child.stdin.take(), input) {
        thread::spawn(move || {
            let _ = pipe.write_all(&input);
        });
    }
    let overflow = Arc::new(AtomicBool::new(false));
    let out_flag = overflow.clone();
    let err_flag = overflow.clone();
    let out_pipe = child.stdout.take().expect("piped stdout");
    let err_pipe = child.stderr.take().expect("piped stderr");
    let out = thread::spawn(move || capture(out_pipe, out_flag));
    let err = thread::spawn(move || capture(err_pipe, err_flag));
    let start = Instant::now();
    let status = loop {
        let deadline = if long { 300 } else { 30 };
        let stop = if cancel.load(Ordering::Relaxed) {
            Some(error(
                "cancelled",
                "Operation cancelled. Refresh to check the repository state.",
            ))
        } else if overflow.load(Ordering::Relaxed) {
            Some(error(
                "output_limit",
                "Git output exceeded the preview limit.",
            ))
        } else if start.elapsed() > Duration::from_secs(deadline) {
            Some(error(
                "timeout",
                "Git took too long. Refresh before retrying.",
            ))
        } else {
            None
        };
        if let Some(failure) = stop {
            let _ = child.kill();
            let _ = child.wait();
            return Err(failure);
        }
        match child
            .try_wait()
            .map_err(|e| error("process", e.to_string()))?
        {
            Some(status) => break status,
            None => thread::sleep(Duration::from_millis(15)),
        }
    };
    while !(out.is_finished() && err.is_finished()) {
        if start.elapsed() > Duration::from_secs(if long { 300 } else { 30 })
            || cancel.load(Ordering::Relaxed)
        {
            return Err(error(
                "process",
                "A Git child process did not close its output.",
            ));
        }
        thread::sleep(Duration::from_millis(10));
    }
    let read = |handle: thread::JoinHandle<std::io::Result<Vec<u8>>>| -> Result<String> {
        let bytes = handle
            .join()
            .map_err(|_| error("process", "Git output reader stopped."))?
            .map_err(|e| error("process", e.to_string()))?;
        if bytes.len() > OUTPUT_LIMIT {
            return Err(error(
                "output_limit",
                "Git output exceeded the preview limit.",
            ));
        }
        String::from_utf8(bytes)
            .map_err(|_| error("encoding", "Git returned data that is not valid UTF-8."))
    };
    Ok(Output {
        ok: status.success(),
        stdout: read(out)?,
        stderr: read(err)?,
    })
}

pub fn simple(root: Option<&Path>, args: &[&str]) -> Result<String> {
    exec(root, args, None, &AtomicBool::new(false), false)?.checked()
}

fn path_text(s: &str) -> &str {
    s.trim_end_matches(['\r', '\n'])
}

pub fn discover(folder: &Path) -> Result<(PathBuf, bool)> {
    let folder = folder
        .canonicalize()
        .map_err(|e| error("folder", e.to_string()))?;
    if !folder.is_dir() {
        return Err(error("folder", "Choose a folder."));
    }
    let bare = simple(Some(&folder), &["rev-parse", "--is-bare-repository"])?;
    let path = if bare.trim() == "true" {
        simple(Some(&folder), &["rev-parse", "--absolute-git-dir"])?
    } else {
        simple(Some(&folder), &["rev-parse", "--show-toplevel"])?
    };
    let root = PathBuf::from(path_text(&path))
        .canonicalize()
        .map_err(|e| error("folder", e.to_string()))?;
    Ok((root, bare.trim() == "true"))
}

pub fn snapshot(root: &Path, bare: bool, cancel: &AtomicBool) -> Result<Snapshot> {
    if bare {
        let head = simple(Some(root), &["symbolic-ref", "--short", "HEAD"])
            .ok()
            .map(|s| s.trim().to_owned());
        return Ok(Snapshot {
            branch: head,
            state: "bare".into(),
            ..Default::default()
        });
    }
    let text = exec(
        Some(root),
        [
            "status",
            "--porcelain=v2",
            "-z",
            "--branch",
            "--show-stash",
            "-uall",
        ],
        None,
        cancel,
        false,
    )?
    .checked()?;
    let mut result = parse_status(&text);
    let markers = [
        "MERGE_HEAD",
        "rebase-merge",
        "rebase-apply",
        "CHERRY_PICK_HEAD",
        "REVERT_HEAD",
        "BISECT_START",
    ];
    let mut paths = vec!["rev-parse", "--path-format=absolute"];
    for marker in markers.into_iter().chain(["FETCH_HEAD"]) {
        paths.extend(["--git-path", marker]);
    }
    let values = simple(Some(root), &paths)?;
    result.last_fetch = values
        .lines()
        .nth(markers.len())
        .and_then(|path| std::fs::metadata(path).ok())
        .and_then(|metadata| metadata.modified().ok())
        .and_then(|time| time.duration_since(std::time::UNIX_EPOCH).ok())
        .map(|time| time.as_secs());
    result.state = values
        .lines()
        .zip([
            "merging",
            "rebasing",
            "applying",
            "cherry-picking",
            "reverting",
            "bisecting",
        ])
        .find_map(|(path, state)| Path::new(path).exists().then_some(state))
        .unwrap_or(if result.files.iter().any(|f| f.conflict) {
            "conflict"
        } else {
            "idle"
        })
        .into();
    Ok(result)
}

pub(crate) fn github_https(value: &str) -> bool {
    url::Url::parse(value).ok().is_some_and(|address| {
        address.scheme() == "https"
            && address.host_str() == Some("github.com")
            && address.port().is_none()
            && address.username().is_empty()
            && address.password().is_none()
            && address.query().is_none()
            && address.fragment().is_none()
    })
}

pub fn git_url(value: &str) -> Result<&str> {
    let valid = url::Url::parse(value).ok().is_some_and(|url| {
        matches!(url.scheme(), "https" | "ssh")
            && url.host_str().is_some()
            && url.password().is_none()
            && (url.scheme() == "ssh" || url.username().is_empty())
            && url.query().is_none()
            && url.fragment().is_none()
    }) || (value.starts_with("git@")
        && value.split_once(':').is_some_and(|(host, path)| {
            host[4..]
                .chars()
                .all(|c| c.is_ascii_alphanumeric() || ".-".contains(c))
                && host.len() > 4
                && !path.is_empty()
                && !path.contains(['#', '?'])
        }));
    if !valid || value.contains(char::is_whitespace) {
        return Err(error(
            "url",
            "Enter an HTTPS or SSH Git URL without credentials or query parameters.",
        ));
    }
    Ok(value)
}

pub mod operations;
