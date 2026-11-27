use crate::{
    git::{self, error, Result},
    platform::Metadata,
    Workspace,
};
use serde::{Deserialize, Serialize};
use std::{
    collections::{BTreeMap, HashMap},
    sync::atomic::AtomicBool,
    time::{Duration, Instant},
};
use tauri::{AppHandle, Manager};

#[derive(Clone, Default, Deserialize, Serialize)]
pub struct Schedule {
    pub minutes: u16,
    pub paths: Vec<String>,
}

fn configuration(meta: &Metadata) -> Result<BTreeMap<String, Schedule>> {
    let conn = meta.connection()?;
    let mut query = conn
        .prepare("SELECT value FROM settings WHERE key='snapshots'")
        .map_err(super::db_error)?;
    let mut rows = query.query([]).map_err(super::db_error)?;
    if let Some(row) = rows.next().map_err(super::db_error)? {
        let json: String = row.get(0).map_err(super::db_error)?;
        serde_json::from_str(&json)
            .map_err(|_| error("metadata", "Snapshot preferences could not be read."))
    } else {
        Ok(BTreeMap::new())
    }
}

#[tauri::command]
pub fn get_schedule(app: AppHandle, path: String) -> Result<Option<Schedule>> {
    app.state::<Workspace>().repo(&path)?;
    Ok(configuration(&app.state::<Metadata>())?.remove(&path))
}

#[tauri::command]
pub fn set_schedule(
    app: AppHandle,
    path: String,
    schedule: Option<Schedule>,
    confirmed: bool,
) -> Result<()> {
    if !confirmed {
        return Err(error(
            "confirmation",
            "Confirm the file scope and schedule.",
        ));
    }
    let workspace = app.state::<Workspace>();
    let repo = workspace.repo(&path)?;
    if repo.bare {
        return Err(error(
            "snapshot",
            "Choose a repository with a working folder.",
        ));
    }
    let meta = app.state::<Metadata>();
    let mut config = configuration(&meta)?;
    if let Some(schedule) = schedule {
        if !(5..=1440).contains(&schedule.minutes)
            || schedule.paths.is_empty()
            || schedule.paths.len() > 100
        {
            return Err(error(
                "snapshot",
                "Choose 5–1440 minutes and one to 100 tracked paths.",
            ));
        }
        for source in &schedule.paths {
            git::operations::relative(source)?;
            let status = git::simple(
                Some(&repo.path),
                &["ls-files", "--error-unmatch", "--", source],
            )?;
            if status.trim_end().is_empty() {
                return Err(error(
                    "snapshot",
                    "Every selected file must already be tracked.",
                ));
            }
        }
        config.insert(path, schedule);
    } else {
        config.remove(&path);
    }
    meta.set(
        "snapshots",
        &serde_json::to_string(&config).map_err(|e| error("metadata", e.to_string()))?,
    )
}

fn capture(app: &AppHandle, path: &str, schedule: &Schedule) -> Result<bool> {
    crate::job(app, path, |repo, cancel: &AtomicBool| {
        let snapshot = git::snapshot(&repo.path, false, cancel)?;
        if snapshot.state != "idle"
            || snapshot.oid.is_none()
            || snapshot.branch.is_none()
            || snapshot.files.iter().any(|f| f.index != '.' || f.conflict)
        {
            return Ok(false);
        }
        let mut args = vec!["commit", "--only", "-m", "Automatic local snapshot", "--"];
        args.extend(
            snapshot
                .files
                .iter()
                .filter(|f| f.worktree == 'M' && schedule.paths.contains(&f.path))
                .map(|f| f.path.as_str()),
        );
        if args.len() == 5 {
            return Ok(false);
        }
        git::exec(Some(&repo.path), args, None, cancel, false)?.checked()?;
        Ok(true)
    })
}

pub fn start(app: AppHandle) -> std::io::Result<()> {
    std::thread::Builder::new()
        .name("deko-snapshots".into())
        .spawn(move || {
            let mut due = HashMap::<String, (Instant, u16, Vec<String>)>::new();
            loop {
                std::thread::sleep(Duration::from_secs(15));
                let meta = app.state::<Metadata>();
                let Ok(config) = configuration(&meta) else {
                    continue;
                };
                due.retain(|path, _| config.contains_key(path));
                let workspace = app.state::<Workspace>();
                for (path, schedule) in config {
                    if workspace.repo(&path).is_err() {
                        due.remove(&path);
                        continue;
                    }
                    let next =
                        || Instant::now() + Duration::from_secs(u64::from(schedule.minutes) * 60);
                    let (when, minutes, scope) = due
                        .entry(path.clone())
                        .or_insert_with(|| (next(), schedule.minutes, schedule.paths.clone()));
                    if *minutes != schedule.minutes || *scope != schedule.paths {
                        *when = next();
                        *minutes = schedule.minutes;
                        *scope = schedule.paths.clone();
                    }
                    if Instant::now() < *when {
                        continue;
                    }
                    *when = next();
                    match capture(&app, &path, &schedule) {
                        Ok(true) => {
                            let _ = meta.activity(&path, "automaticSnapshot", true);
                        }
                        Err(e) if e.code != "busy" => {
                            let _ = meta.activity(&path, "automaticSnapshot", false);
                        }
                        _ => {}
                    }
                }
            }
        })?;
    Ok(())
}
