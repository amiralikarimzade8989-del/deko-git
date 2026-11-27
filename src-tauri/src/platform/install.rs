use crate::git::{error, executable, Result};
use std::process::{Command, Stdio};

#[tauri::command]
pub async fn install_git(confirmed: bool) -> Result<String> {
    if !confirmed {
        return Err(error(
            "confirmation",
            "Confirm installing Git through the system package manager.",
        ));
    }
    crate::background(|| {
        if executable().is_ok() { return Ok("Git is already available.".into()); }
        #[cfg(windows)]
        let (program, args) = ("winget", &["install", "--id", "Git.Git", "--exact", "--source", "winget", "--accept-source-agreements", "--accept-package-agreements"][..]);
        #[cfg(target_os = "linux")]
        let (program, args) = ("pkcon", &["install", "-y", "git"][..]);
        let resolved = which::which(program).map_err(|_| error("installer", "System package manager unavailable. Open the official Git downloads page."))?;
        let mut command = Command::new(resolved);
        command.args(args).stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::null());
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            command.creation_flags(0x08000000);
        }
        let outcome = command.status().map_err(|_| error("installer", "The package manager could not start."))?;
        if !outcome.success() {
            return Err(error("installer", "Git installation was cancelled or did not finish. Try the official downloads page."));
        }
        Ok("Git installation finished. Restart DeKo Git to detect the installation.".into())
    }).await
}
