use crate::git::{error, Result};
use serde::Serialize;
use tauri::{AppHandle, Manager};
use tauri_plugin_opener::OpenerExt;
use tauri_plugin_updater::{Update, UpdaterExt};

#[derive(Serialize)]
pub struct UpdateInfo {
    version: String,
    notes: Option<String>,
}

fn configuration() -> Result<(url::Url, &'static str)> {
    let key = option_env!("DEKO_UPDATE_PUBLIC_KEY").filter(|value| !value.trim().is_empty());
    let address = option_env!("DEKO_UPDATE_URL").and_then(|value| url::Url::parse(value).ok());
    match (address, key) {
        (Some(address), Some(key))
            if address.scheme() == "https"
                && address.username().is_empty()
                && address.password().is_none() =>
        {
            Ok((address, key))
        }
        _ => Err(error(
            "update_config",
            "This build uses manual updates. A signed update feed was not configured.",
        )),
    }
}

async fn latest(app: &AppHandle) -> Result<Option<Update>> {
    let (endpoint, key) = configuration()?;
    let failure = |_| {
        error(
            "update",
            "Could not check for an update. Try again from a working connection.",
        )
    };
    app.updater_builder()
        .pubkey(key)
        .endpoints(vec![endpoint])
        .map_err(failure)?
        .timeout(std::time::Duration::from_secs(20))
        .build()
        .map_err(failure)?
        .check()
        .await
        .map_err(failure)
}

#[tauri::command]
pub async fn check_update(app: AppHandle) -> Result<Option<UpdateInfo>> {
    Ok(latest(&app).await?.map(|update| UpdateInfo {
        version: update.version,
        notes: update.body,
    }))
}

#[tauri::command]
pub async fn install_update(app: AppHandle, version: String, confirmed: bool) -> Result<()> {
    if !confirmed {
        return Err(error(
            "confirmation",
            "Review the release notes and confirm installation.",
        ));
    }
    let update = latest(&app)
        .await?
        .filter(|update| update.version == version)
        .ok_or_else(|| {
            error(
                "update",
                "The available version changed. Check for updates again.",
            )
        })?;
    let ws = app.state::<crate::Workspace>();
    {
        let active = ws
            .active
            .lock()
            .map_err(|_| error("busy", "Workspace is unavailable."))?;
        if !active.is_empty() {
            return Err(error(
                "busy",
                "Finish the active Git operation before installing an update.",
            ));
        }
    }
    update.download_and_install(|_, _| {}, || {}).await
        .map_err(|_| error("update_signature", "The updater could not download, verify, or install the signed package. Use the release’s manual download."))
}

#[tauri::command]
pub fn open_releases(app: AppHandle) -> Result<()> {
    let page = option_env!("DEKO_RELEASES_URL").ok_or_else(|| {
        error(
            "update_config",
            "Use the same distribution source you used to download this installer.",
        )
    })?;
    let url = url::Url::parse(page)
        .map_err(|_| error("update_config", "The release link is unavailable."))?;
    if url.scheme() != "https" {
        return Err(error("update_config", "The release link must use HTTPS."));
    }
    app.opener()
        .open_url(url.as_str(), None::<&str>)
        .map_err(|_| error("browser", "Could not open the releases page."))
}
