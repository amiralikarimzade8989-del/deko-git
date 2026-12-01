pub mod git;
mod platform;
mod providers;

use git::{
    error,
    operations::{branch_name, operate_authenticated, Reply, Request},
    simple, snapshot, Result, Snapshot,
};
use platform::{Metadata, Profile};
use serde::{Deserialize, Serialize};
use std::{
    collections::HashMap,
    path::{Path, PathBuf},
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc, Mutex,
    },
};
use tauri::{AppHandle, Manager};
use tauri_plugin_opener::OpenerExt;

#[derive(Default)]
struct Workspace {
    repos: Mutex<HashMap<String, Repo>>,
    active: Mutex<HashMap<String, Arc<AtomicBool>>>,
}

#[derive(Clone)]
struct Repo {
    path: PathBuf,
    bare: bool,
    trusted: bool,
    group: String,
}

#[derive(Serialize)]
struct Opened {
    path: String,
    bare: bool,
    trusted: bool,
    kind: &'static str,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct ProjectRequest {
    folder: String,
    mode: ProjectMode,
    #[serde(default)]
    name: String,
    #[serde(default)]
    branch: String,
    #[serde(default)]
    url: String,
    #[serde(default)]
    depth: u32,
    #[serde(default)]
    partial: bool,
    #[serde(default)]
    sparse: bool,
    #[serde(default)]
    readme: bool,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
enum ProjectMode {
    Open,
    Create,
    Clone,
}

fn display(path: &Path) -> String {
    let name = path.to_string_lossy();
    #[cfg(windows)]
    {
        if let Some(unc) = name.strip_prefix(r"\\?\UNC\") {
            return format!(r"\\{unc}");
        }
        if let Some(normal) = name.strip_prefix(r"\\?\") {
            return normal.into();
        }
    }
    name.into_owned()
}

impl Workspace {
    fn repo(&self, path: &str) -> Result<Repo> {
        let repos = self
            .repos
            .lock()
            .map_err(|_| error("busy", "Workspace is unavailable."))?;
        let repo = repos
            .get(path)
            .ok_or_else(|| error("repo", "Open this repository first."))?;
        if !repo.trusted {
            return Err(error(
                "trust",
                "Trust this repository before running Git operations.",
            ));
        }
        Ok(repo.clone())
    }
    fn reserve(&self, key: &str) -> Result<Arc<AtomicBool>> {
        let mut active = self
            .active
            .lock()
            .map_err(|_| error("busy", "Workspace is unavailable."))?;
        if active.contains_key(key) {
            return Err(error(
                "busy",
                "A Git operation is already running on this repository.",
            ));
        }
        let cancel = Arc::new(AtomicBool::new(false));
        active.insert(key.into(), cancel.clone());
        Ok(cancel)
    }
}

async fn background<T: Send + 'static>(
    job: impl FnOnce() -> Result<T> + Send + 'static,
) -> Result<T> {
    tauri::async_runtime::spawn_blocking(job)
        .await
        .map_err(|_| error("process", "Background operation stopped."))?
}

fn register(app: &AppHandle, path: PathBuf, bare: bool, trusted: bool) -> Result<Opened> {
    let label = display(&path);
    let common = simple(
        Some(&path),
        &["rev-parse", "--path-format=absolute", "--git-common-dir"],
    )?;
    let common = PathBuf::from(common.trim_end_matches(['\r', '\n']))
        .canonicalize()
        .map_err(|e| error("repo", e.to_string()))?;
    let group = display(&common);
    let kind = if bare {
        "bare"
    } else if path.join(".git").is_file() {
        if group.replace('\\', "/").contains("/modules/") {
            "submodule"
        } else {
            "worktree"
        }
    } else {
        "repository"
    };
    let workspace = app.state::<Workspace>();
    let mut repos = workspace
        .repos
        .lock()
        .map_err(|_| error("busy", "Workspace is unavailable."))?;
    let trusted = trusted || repos.get(&label).is_some_and(|r| r.trusted);
    repos.insert(
        label.clone(),
        Repo {
            path,
            bare,
            trusted,
            group,
        },
    );
    app.state::<Metadata>().recent(&label)?;
    Ok(Opened {
        path: label,
        bare,
        trusted,
        kind,
    })
}

#[tauri::command]
async fn project(app: AppHandle, request: ProjectRequest) -> Result<Opened> {
    background(move || {
        let folder = PathBuf::from(&request.folder);
        if !folder.is_absolute() || !folder.is_dir() { return Err(error("folder", "Choose an existing local folder.")); }
        let created = matches!(request.mode, ProjectMode::Create);
        let location = match request.mode {
            ProjectMode::Open => folder,
            ProjectMode::Create => {
                if git::discover(&folder).is_ok() { return Err(error("repo", "This folder belongs to an existing repository. Open the project to continue.")); }
                let branch = branch_name(&request.branch)?;
                simple(Some(&folder), &["init", "--template=", "--initial-branch", branch, "--", "."])?;
                if request.readme {
                    use std::io::Write;
                    let path = folder.join("README.md");
                    if !path.exists() {
                        std::fs::OpenOptions::new().create_new(true).write(true).open(path)
                            .and_then(|mut file| file.write_all(b"# Project\n")).map_err(|e| error("file", e.to_string()))?;
                    }
                }
                folder
            }
            ProjectMode::Clone => {
                if request.name.is_empty() || request.name.starts_with('-') || request.name.ends_with(['.',' '])
                    || request.name.contains(['/', '\\', ':', '\0']) || request.name == "." || request.name == ".." {
                    return Err(error("folder", "Enter a single destination folder name."));
                }
                let destination = folder.join(&request.name);
                if destination.exists() { return Err(error("folder", "Choose a new clone folder name.")); }
                let mut args = vec!["clone", "--template=", "--no-recurse-submodules"];
                if !request.branch.is_empty() { args.extend(["--branch", branch_name(&request.branch)?]); }
                let depth = request.depth.to_string();
                if request.depth > 0 { args.extend(["--depth", &depth]); }
                if request.partial { args.push("--filter=blob:none"); }
                if request.sparse { args.push("--sparse"); }
                let url = git::git_url(&request.url)?;
                let token = if git::github_https(url) { providers::active_token(&app) } else { None };
                args.extend(["--", url, &request.name]);
                git::exec_authenticated(Some(&folder), args, None, &AtomicBool::new(false), true, token.as_deref())?.checked()?;
                destination
            }
        };
        let (root, bare) = git::discover(&location)?;
        register(&app, root, bare, created)
    }).await
}

#[tauri::command]
fn trust(app: AppHandle, path: String, enabled: bool) -> Result<()> {
    let ws = app.state::<Workspace>();
    let mut repos = ws
        .repos
        .lock()
        .map_err(|_| error("busy", "Workspace is unavailable."))?;
    repos
        .get_mut(&path)
        .ok_or_else(|| error("repo", "Open this repository first."))?
        .trusted = enabled;
    Ok(())
}

fn job<T>(
    app: &AppHandle,
    path: &str,
    operation: impl FnOnce(&Repo, &AtomicBool) -> Result<T>,
) -> Result<T> {
    let ws = app.state::<Workspace>();
    let repo = ws.repo(path)?;
    let flag = ws.reserve(&repo.group)?;
    let result = (|| {
        if git::discover(&repo.path)? != (repo.path.clone(), repo.bare) {
            return Err(error(
                "repo",
                "Repository location changed. Reopen it before continuing.",
            ));
        }
        operation(&repo, &flag)
    })();
    if let Ok(mut active) = ws.active.lock() {
        active.remove(&repo.group);
    }
    result
}

#[tauri::command]
async fn status(app: AppHandle, path: String) -> Result<Snapshot> {
    background(move || {
        job(&app, &path, |repo, cancel| {
            snapshot(&repo.path, repo.bare, cancel)
        })
    })
    .await
}

fn transfer_token(app: &AppHandle, root: &Path, request: &Request) -> Option<String> {
    use git::operations::Kind;
    let (fetch, push) = match request.kind {
        Kind::Fetch | Kind::Pull => (true, false),
        Kind::Push | Kind::PushTag | Kind::DeleteRemoteBranch => (false, true),
        Kind::Sync => (true, true),
        _ => return None,
    };
    if request.a.is_empty()
        || !request
            .a
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b"._-".contains(&b))
    {
        return None;
    }
    for push_url in [false, true]
        .into_iter()
        .filter(|is_push| if *is_push { push } else { fetch })
    {
        let mut args = vec!["remote", "get-url", "--all"];
        if push_url {
            args.push("--push");
        }
        args.extend(["--", &request.a]);
        let urls = simple(Some(root), &args).ok()?;
        if urls.trim().is_empty() || !urls.lines().all(|url| git::github_https(url.trim())) {
            return None;
        }
    }
    providers::active_token(app)
}

#[tauri::command]
async fn git_operation(app: AppHandle, path: String, request: Request) -> Result<Reply> {
    background(move || {
        let reading = request.reading();
        let label = request.label();
        let result = job(&app, &path, |repo, cancel| {
            use git::operations::Kind;
            let backup =
                if request.confirmed && matches!(request.kind, Kind::Restore | Kind::RestoreHunk) {
                    backup_file(&app, &repo.path, &request.a)?
                } else {
                    None
                };
            let token = transfer_token(&app, &repo.path, &request);
            let mut reply = operate_authenticated(&repo.path, request, cancel, token.as_deref())?;
            if let Some(backup) = backup {
                reply
                    .text
                    .push_str(&format!("\nBackup: {}", display(&backup)));
            }
            Ok(reply)
        });
        if !reading {
            let _ = app
                .state::<Metadata>()
                .activity(&path, &label, result.is_ok());
        }
        result
    })
    .await
}

#[tauri::command]
fn cancel(app: AppHandle, path: String) -> Result<()> {
    let ws = app.state::<Workspace>();
    let repo = ws.repo(&path)?;
    let active = ws
        .active
        .lock()
        .map_err(|_| error("busy", "Workspace is unavailable."))?;
    if let Some(flag) = active.get(&repo.group) {
        flag.store(true, Ordering::Relaxed);
    }
    Ok(())
}

#[tauri::command]
async fn git_info() -> Result<String> {
    background(|| Ok(simple(None, &["--version"])?.trim().into())).await
}

#[tauri::command]
async fn command_catalog() -> Result<String> {
    background(|| {
        simple(
            None,
            &["help", "-a", "--no-external-commands", "--no-aliases"],
        )
    })
    .await
}

#[tauri::command]
fn open_help(app: AppHandle, page: String) -> Result<()> {
    let url = match page.as_str() {
        "git" => "https://git-scm.com/downloads".to_owned(),
        "github-cli" => "https://cli.github.com/".to_owned(),
        "oauth" => "https://github.com/settings/developers".to_owned(),
        "lfs" => "https://git-lfs.com/".to_owned(),
        name if !name.is_empty()
            && name
                .bytes()
                .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-') =>
        {
            format!("https://git-scm.com/docs/git-{name}")
        }
        _ => return Err(error("url", "Choose a supported documentation page.")),
    };
    app.opener()
        .open_url(url, None::<&str>)
        .map_err(|e| error("browser", e.to_string()))
}

#[tauri::command]
fn profile(meta: tauri::State<Metadata>) -> Result<Profile> {
    meta.profile()
}

#[tauri::command]
fn setting(meta: tauri::State<Metadata>, key: String, value: String) -> Result<()> {
    if !matches!(
        key.as_str(),
        "language"
            | "theme"
            | "mode"
            | "contrast"
            | "motion"
            | "scale"
            | "onboarded"
            | "welcomeTour"
            | "tabs"
            | "searches"
            | "accent"
    ) || value.len() > 16_000
    {
        return Err(error("setting", "This preference could not be saved."));
    }
    if key == "onboarded"
        && !meta
            .profile()?
            .settings
            .get("github")
            .is_some_and(|s| !s.is_empty())
    {
        return Err(error("authentication", "Complete GitHub sign-in first."));
    }
    meta.set(&key, &value)
}

#[tauri::command]
fn pin(meta: tauri::State<Metadata>, path: String, pinned: bool) -> Result<()> {
    meta.pin(&path, pinned)
}

fn data_directory(app: &AppHandle) -> tauri::Result<PathBuf> {
    std::env::var_os("DEKO_WORKSPACE_DATA_DIR")
        .map(PathBuf::from)
        .filter(|path| path.is_absolute())
        .map_or_else(|| app.path().app_data_dir(), Ok)
}

fn backup_file(app: &AppHandle, repo: &Path, path: &str) -> Result<Option<PathBuf>> {
    let source = git::operations::secure_path(repo, path)?;
    if !source.is_file() {
        return Ok(None);
    }

    let home = data_directory(app).map_err(|e| error("backup", e.to_string()))?;
    let stamp = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_err(|e| error("backup", e.to_string()))?
        .as_nanos();
    let directory = home
        .join("recovery")
        .join(format!("{stamp}-{}", std::process::id()));
    std::fs::create_dir_all(&directory).map_err(|e| error("backup", e.to_string()))?;
    let destination = directory.join(
        source
            .file_name()
            .ok_or_else(|| error("backup", "File name is unavailable."))?,
    );
    std::fs::copy(source, &destination).map_err(|e| error("backup", e.to_string()))?;
    Ok(Some(destination))
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(Workspace::default())
        .manage(providers::Auth::default())
        .manage(providers::github_cli::SignIn::default())
        .setup(|app| {
            let home = data_directory(app.handle())?;
            let meta = Metadata::open(&home).map_err(|e| std::io::Error::other(e.message))?;
            app.manage(meta);
            platform::snapshots::start(app.handle().clone())?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            project,
            trust,
            status,
            git_operation,
            cancel,
            git_info,
            command_catalog,
            open_help,
            profile,
            setting,
            pin,
            providers::device_start,
            providers::device_browser,
            providers::github_cli::github_start,
            providers::github_cli::github_poll,
            providers::github_cli::github_cancel,
            providers::device_poll,
            providers::device_cancel,
            providers::disconnect,
            providers::account_select,
            providers::github_request,
            platform::updates::check_update,
            platform::updates::install_update,
            platform::updates::open_releases,
            platform::install::install_git,
            platform::snapshots::get_schedule,
            platform::snapshots::set_schedule,
            platform::integrations::open_tool
        ])
        .run(tauri::generate_context!())
        .expect("Could not start DeKo Git");
}
