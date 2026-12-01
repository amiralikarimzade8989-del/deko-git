use super::{api, Account, Method};
use crate::{
    git::{error, Result},
    platform::Metadata,
};
use serde::Serialize;
use std::{
    io::{BufRead, BufReader, Read},
    path::PathBuf,
    process::{Child, Command, Stdio},
    sync::{Arc, Mutex},
    time::{Duration, Instant},
};
use tauri::{AppHandle, Manager};

#[derive(Default)]
pub struct SignIn(Mutex<Option<Pending>>);

struct Pending {
    child: Child,
    started: Instant,
    output: Arc<Mutex<Progress>>,
}

#[derive(Clone, Default)]
struct Progress {
    code: Option<String>,
    network_error: bool,
}

#[derive(Serialize)]
#[serde(tag = "state", rename_all = "camelCase")]
pub enum SignInStatus {
    Starting,
    Code { code: String },
    Connected { account: Account },
}

fn command(app: &AppHandle) -> Result<Command> {
    let resources = app
        .path()
        .resource_dir()
        .map_err(|_| error("github_cli", "GitHub sign-in is unavailable."))?;
    #[cfg(windows)]
    let bundled = resources.join("github-cli/gh.exe");
    #[cfg(not(windows))]
    let bundled = resources.join("github-cli/gh");
    let executable = bundled
        .is_file()
        .then_some(bundled)
        .or_else(|| {
            if cfg!(debug_assertions) && cfg!(windows) {
                let path =
                    PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("vendor/github-cli/gh.exe");
                if path.is_file() {
                    return Some(path);
                }
            }
            which::which("gh").ok().filter(|path| {
                path.is_absolute()
                    && (!cfg!(windows)
                        || path
                            .extension()
                            .is_some_and(|ext| ext.eq_ignore_ascii_case("exe")))
            })
        })
        .ok_or_else(|| {
            error(
                "github_cli_missing",
                "Install GitHub CLI to sign in on this computer.",
            )
        })?;
    let config = crate::data_directory(app)
        .map_err(|_| error("github_cli", "Cannot open the sign-in folder."))?
        .join("github-cli");
    std::fs::create_dir_all(&config)
        .map_err(|_| error("github_cli", "Cannot create the sign-in folder."))?;
    let mut command = Command::new(executable);
    let empty_config = if cfg!(windows) { "NUL" } else { "/dev/null" };
    command
        .current_dir(&config)
        .env("GH_PROMPT_DISABLED", "1")
        .env("GH_NO_UPDATE_NOTIFIER", "1")
        .env("GH_NO_EXTENSION_UPDATE_NOTIFIER", "1")
        .env("GH_TELEMETRY", "false")
        .env("GIT_CONFIG_GLOBAL", empty_config)
        .env("GIT_CONFIG_SYSTEM", empty_config)
        .env("NO_COLOR", "1")
        .env_remove("CLICOLOR_FORCE")
        .env_remove("GH_FORCE_TTY");
    for key in [
        "GH_HOST",
        "GH_TOKEN",
        "GITHUB_TOKEN",
        "GH_ENTERPRISE_TOKEN",
        "GITHUB_ENTERPRISE_TOKEN",
        "GH_DEBUG",
    ] {
        command.env_remove(key);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }
    command.stdin(Stdio::null());
    Ok(command)
}

fn extract_code(line: &str) -> Option<String> {
    let code = line.split_once("First copy your one-time code: ")?.1.trim();
    let code = code.as_bytes();
    (code.len() == 9
        && code[4] == b'-'
        && code
            .iter()
            .enumerate()
            .all(|(i, c)| i == 4 || c.is_ascii_uppercase() || c.is_ascii_digit()))
    .then(|| String::from_utf8_lossy(code).into_owned())
}

fn stop(mut pending: Pending) {
    let _ = pending.child.kill();
    let _ = pending.child.wait();
}

#[tauri::command]
pub fn github_start(app: AppHandle) -> Result<()> {
    let state = app.state::<SignIn>();
    let mut active = state
        .0
        .lock()
        .map_err(|_| error("busy", "Sign-in is busy."))?;
    if active.is_some() {
        return Err(error("busy", "A GitHub sign-in is already in progress."));
    }
    let mut child = command(&app)?
        .args([
            "auth",
            "login",
            "--hostname",
            "github.com",
            "--web",
            "--git-protocol",
            "https",
            "--skip-ssh-key",
            "--clipboard=false",
            "--expiring=false",
        ])
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|_| error("github_cli", "Could not start GitHub sign-in."))?;
    let stderr = child.stderr.take().expect("GitHub CLI stderr");
    let output = Arc::new(Mutex::new(Progress::default()));
    let observed = output.clone();
    std::thread::spawn(move || {
        for line in BufReader::new(stderr.take(64 * 1024))
            .lines()
            .map_while(std::result::Result::ok)
        {
            if let Ok(mut progress) = observed.lock() {
                if let Some(code) = extract_code(&line) {
                    progress.code = Some(code);
                }
                let line = line.to_ascii_lowercase();
                progress.network_error |= [
                    "connection",
                    "timeout",
                    "no such host",
                    "network",
                    "tls handshake",
                ]
                .iter()
                .any(|term| line.contains(term));
            }
        }
    });
    *active = Some(Pending {
        child,
        output,
        started: Instant::now(),
    });
    Ok(())
}

#[tauri::command]
pub fn github_cancel(state: tauri::State<SignIn>) -> Result<()> {
    if let Some(pending) = state
        .0
        .lock()
        .map_err(|_| error("busy", "Sign-in is busy."))?
        .take()
    {
        stop(pending);
    }
    Ok(())
}

#[tauri::command]
pub async fn github_poll(app: AppHandle) -> Result<SignInStatus> {
    {
        let state = app.state::<SignIn>();
        let mut active = state
            .0
            .lock()
            .map_err(|_| error("busy", "Sign-in is busy."))?;
        let pending = active
            .as_mut()
            .ok_or_else(|| error("cancelled", "Sign-in cancelled."))?;
        if pending.started.elapsed() > Duration::from_secs(15 * 60) {
            if let Some(pending) = active.take() {
                stop(pending);
            }
            return Err(error(
                "expired",
                "The sign-in code expired. Try signing in again.",
            ));
        }
        let progress = pending
            .output
            .lock()
            .map_err(|_| error("busy", "Sign-in is busy."))?
            .clone();
        match pending
            .child
            .try_wait()
            .map_err(|_| error("github_cli", "Could not check GitHub sign-in."))?
        {
            None => {
                return Ok(progress
                    .code
                    .map_or(SignInStatus::Starting, |code| SignInStatus::Code { code }))
            }
            Some(result) => {
                *active = None;
                if !result.success() {
                    return Err(if progress.network_error {
                        error(
                            "network",
                            "GitHub could not be reached. Check your connection and try again.",
                        )
                    } else {
                        error(
                            "github_cli",
                            "GitHub sign-in did not finish. Try signing in again.",
                        )
                    });
                }
            }
        }
    }
    let handle = app.clone();
    let token = crate::background(move || session_token(&handle, None)).await?;
    let profile = api(&token, Method::GET, "/user", None).await?;
    let login = profile["login"]
        .as_str()
        .ok_or_else(|| error("provider", "GitHub returned no username."))?;
    let account = Account {
        login: login.into(),
        name: profile["name"].as_str().unwrap_or(login).into(),
        email: format!(
            "{}+{login}@users.noreply.github.com",
            profile["id"].as_u64().unwrap_or_default()
        ),
    };
    let meta = app.state::<Metadata>();
    meta.set(
        &format!("github.{login}"),
        &serde_json::to_string(&account).map_err(|e| error("encoding", e.to_string()))?,
    )?;
    meta.set("github", login)?;
    meta.set(&format!("github_source.{login}"), "cli")?;
    Ok(SignInStatus::Connected { account })
}

pub(super) fn session_token(app: &AppHandle, login: Option<&str>) -> Result<String> {
    let mut cmd = command(app)?;
    cmd.args(["auth", "token", "--hostname", "github.com", "--no-refresh"]);
    if let Some(login) = login {
        if login.is_empty()
            || !login
                .bytes()
                .all(|b| b.is_ascii_alphanumeric() || b == b'-')
        {
            return Err(error("account", "Choose a GitHub account."));
        }
        cmd.args(["--user", login]);
    }
    let output = cmd
        .output()
        .map_err(|_| error("github_cli", "Cannot read the GitHub session."))?;
    let token = String::from_utf8(output.stdout)
        .unwrap_or_default()
        .trim()
        .to_owned();
    if !output.status.success()
        || token.is_empty()
        || token.len() > 4096
        || token.contains(char::is_whitespace)
    {
        return Err(error(
            "authentication",
            "Reconnect your GitHub account and try again.",
        ));
    }
    Ok(token)
}

#[cfg(test)]
mod tests {
    use super::extract_code;

    #[test]
    fn extracts_only_the_exact_device_code() {
        assert_eq!(
            extract_code("! First copy your one-time code: A1BB-CC2D").as_deref(),
            Some("A1BB-CC2D")
        );
        assert!(extract_code("First copy your one-time code: https://github.com").is_none());
        assert!(extract_code("gho_this_is_never_a_device_code").is_none());
    }
}
