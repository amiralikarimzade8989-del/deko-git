use crate::{
    git::{error, Result},
    Workspace,
};
use std::{
    path::PathBuf,
    process::{Command, Stdio},
};
use tauri::{AppHandle, Manager};
use tauri_plugin_opener::OpenerExt;

#[cfg(windows)]
fn editor(name: &str) -> Option<PathBuf> {
    let relative = match name {
        "vscode" => "Microsoft VS Code/Code.exe",
        "cursor" => "cursor/Cursor.exe",
        "zed" => "Zed/Zed.exe",
        _ => return None,
    };
    let per_user = std::env::var_os("LOCALAPPDATA")
        .map(|root| PathBuf::from(root).join("Programs").join(relative));
    let global = std::env::var_os("ProgramFiles").map(|root| PathBuf::from(root).join(relative));
    per_user.into_iter().chain(global).find(|p| p.is_file())
}

#[cfg(not(windows))]
fn editor(name: &str) -> Option<PathBuf> {
    which::which(match name {
        "vscode" => "code",
        "cursor" => "cursor",
        "zed" => "zed",
        _ => return None,
    })
    .ok()
}

#[tauri::command]
pub fn open_tool(app: AppHandle, path: String, tool: String, confirmed: bool) -> Result<()> {
    if !confirmed {
        return Err(error(
            "confirmation",
            "Confirm opening the current project in an external tool.",
        ));
    }
    let root = app.state::<Workspace>().repo(&path)?.path;
    if tool == "folder" {
        return app
            .opener()
            .open_path(crate::display(&root), None::<&str>)
            .map_err(|_| error("integration", "Could not open the project folder."));
    }
    if ["vscode", "cursor", "zed"].contains(&tool.as_str()) {
        let executable =
            editor(&tool).ok_or_else(|| error("integration", "This editor was not detected."))?;
        Command::new(executable)
            .arg(".")
            .current_dir(root)
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .map_err(|_| error("integration", "Could not launch the editor."))?;
        return Ok(());
    }
    if tool != "terminal" {
        return Err(error("integration", "Choose a supported external tool."));
    }
    #[cfg(windows)]
    let (name, args) = ("wt.exe", vec!["-d", path.as_str()]);
    #[cfg(not(windows))]
    let (name, args) = ("xdg-terminal-exec", Vec::<&str>::new());
    let executable = which::which(name).map_err(|_| {
        error(
            "integration",
            "A supported default terminal was not detected.",
        )
    })?;
    Command::new(executable)
        .args(args)
        .current_dir(root)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|_| error("integration", "Could not launch the terminal."))?;
    Ok(())
}
