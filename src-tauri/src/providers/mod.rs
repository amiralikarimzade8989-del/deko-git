pub mod github_cli;

use crate::{
    git::{error, Result},
    platform::Metadata,
};
use reqwest::{Client, Method};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    collections::HashMap,
    sync::Mutex,
    time::{Duration, Instant},
};
use tauri::{AppHandle, Manager};
use tauri_plugin_opener::OpenerExt;

const DEVICE: &str = "https://github.com/login/device";
const API: &str = "https://api.github.com";

struct Pending {
    client_id: String,
    device_code: String,
    expires: Instant,
    next: Instant,
    interval: Duration,
}
#[derive(Default)]
pub struct Auth(Mutex<Option<Pending>>);

#[derive(Deserialize)]
struct DeviceResponse {
    device_code: String,
    user_code: String,
    interval: u64,
    expires_in: u64,
}

#[derive(Serialize)]
pub struct DeviceCode {
    code: String,
    interval: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Account {
    pub login: String,
    pub name: String,
    pub email: String,
}

fn client() -> Result<Client> {
    Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .user_agent("DeKo-Git/0.1")
        .timeout(Duration::from_secs(25))
        .build()
        .map_err(|_| error("network", "Network client is unavailable."))
}

fn entry(login: &str) -> Result<keyring::Entry> {
    if login.is_empty()
        || !login
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || c == b'-')
    {
        return Err(error("account", "Choose an existing GitHub account."));
    }
    keyring::Entry::new("app.deko.git/github", login)
        .map_err(|_| error("keyring", "System credential storage is unavailable."))
}

async fn api(token: &str, method: Method, path: &str, body: Option<Value>) -> Result<Value> {
    let mut req = client()?
        .request(method, format!("{API}{path}"))
        .header("Accept", "application/vnd.github+json")
        .bearer_auth(token);
    if let Some(body) = body {
        req = req.json(&body);
    }
    let res = req.send().await.map_err(|_| {
        error(
            "network",
            "Cannot reach GitHub. Check your internet connection.",
        )
    })?;
    if !res.status().is_success() {
        return Err(error(
            "provider",
            format!(
                "GitHub returned HTTP {}. Review permissions and account access.",
                res.status().as_u16()
            ),
        ));
    }
    res.json()
        .await
        .map_err(|_| error("provider", "GitHub returned an unreadable response."))
}

#[tauri::command]
pub async fn device_start(app: AppHandle, client_id: String) -> Result<DeviceCode> {
    let client_id = if client_id.trim().is_empty() {
        option_env!("DEKO_GITHUB_CLIENT_ID")
            .unwrap_or_default()
            .to_owned()
    } else {
        client_id.trim().to_owned()
    };
    if client_id.len() < 10
        || client_id.len() > 120
        || !client_id
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || c == b'_')
    {
        return Err(error(
            "oauth_config",
            "Enter the Client ID of a GitHub OAuth app with Device Flow enabled.",
        ));
    }
    let response = client()?
        .post(format!("{DEVICE}/code"))
        .header("Accept", "application/json")
        .form(&[
            ("client_id", client_id.as_str()),
            ("scope", "repo read:user"),
        ])
        .send()
        .await
        .map_err(|_| error("network", "Cannot reach GitHub."))?;
    if !response.status().is_success() {
        return Err(error(
            "provider",
            "GitHub declined the request. Check the Client ID and enable Device Flow.",
        ));
    }
    let code: DeviceResponse = response.json().await.map_err(|_| {
        error(
            "provider",
            "GitHub returned no device code. Check the OAuth configuration.",
        )
    })?;
    let interval = Duration::from_secs(code.interval.max(5));
    let auth = app.state::<Auth>();
    *auth
        .0
        .lock()
        .map_err(|_| error("busy", "Sign-in is busy."))? = Some(Pending {
        client_id,
        device_code: code.device_code,
        expires: Instant::now() + Duration::from_secs(code.expires_in),
        next: Instant::now() + interval,
        interval,
    });
    Ok(DeviceCode {
        code: code.user_code,
        interval: interval.as_secs(),
    })
}

#[tauri::command]
pub fn device_browser(app: AppHandle) -> Result<()> {
    app.opener()
        .open_url(DEVICE, None::<&str>)
        .map_err(|_| error("browser", "Open github.com/login/device in your browser."))
}

#[tauri::command]
pub fn device_cancel(auth: tauri::State<Auth>) -> Result<()> {
    *auth
        .0
        .lock()
        .map_err(|_| error("busy", "Sign-in is busy."))? = None;
    Ok(())
}

#[tauri::command]
pub async fn device_poll(app: AppHandle) -> Result<Option<Account>> {
    let (id, code) = {
        let auth = app.state::<Auth>();
        let mut guard = auth
            .0
            .lock()
            .map_err(|_| error("busy", "Sign-in is busy."))?;
        let flow = guard
            .as_mut()
            .ok_or_else(|| error("cancelled", "Start GitHub sign-in first."))?;
        let now = Instant::now();
        if now >= flow.expires {
            *guard = None;
            return Err(error("expired", "Your code expired. Request a new code."));
        }
        if now < flow.next {
            return Ok(None);
        }
        flow.next = now + flow.interval;
        (flow.client_id.clone(), flow.device_code.clone())
    };
    let response: HashMap<String, Value> = client()?
        .post("https://github.com/login/oauth/access_token")
        .header("Accept", "application/json")
        .form(&[
            ("client_id", id.as_str()),
            ("device_code", code.as_str()),
            ("grant_type", "urn:ietf:params:oauth:grant-type:device_code"),
        ])
        .send()
        .await
        .map_err(|_| error("network", "Cannot reach GitHub."))?
        .json()
        .await
        .map_err(|_| error("provider", "GitHub returned an unreadable response."))?;
    if let Some(token) = response.get("access_token").and_then(Value::as_str) {
        let profile = api(token, Method::GET, "/user", None).await?;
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
        let auth = app.state::<Auth>();
        let mut guard = auth
            .0
            .lock()
            .map_err(|_| error("busy", "Sign-in is busy."))?;
        if !guard.as_ref().is_some_and(|flow| flow.device_code == code) {
            return Err(error("cancelled", "Sign-in was cancelled."));
        }
        let credential = entry(login)?;
        credential.set_password(token).map_err(|_| {
            error(
                "keyring",
                "Unlock the system keyring and retry GitHub sign-in.",
            )
        })?;
        let metadata = app.state::<Metadata>();
        metadata.set(
            &format!("github.{login}"),
            &serde_json::to_string(&account).map_err(|e| error("encoding", e.to_string()))?,
        )?;
        metadata.set("github", login)?;
        *guard = None;
        return Ok(Some(account));
    }
    let auth = app.state::<Auth>();
    let mut guard = auth
        .0
        .lock()
        .map_err(|_| error("busy", "Sign-in is busy."))?;
    let Some(flow) = guard.as_mut().filter(|flow| flow.device_code == code) else {
        return Ok(None);
    };
    match response
        .get("error")
        .and_then(Value::as_str)
        .unwrap_or_default()
    {
        "authorization_pending" => Ok(None),
        "slow_down" => {
            flow.interval += Duration::from_secs(5);
            flow.next = Instant::now() + flow.interval;
            Ok(None)
        }
        "expired_token" => {
            *guard = None;
            Err(error("expired", "Your code expired. Request a new code."))
        }
        "access_denied" => {
            *guard = None;
            Err(error("denied", "GitHub sign-in was declined."))
        }
        _ => {
            *guard = None;
            Err(error("provider", "GitHub could not complete sign-in."))
        }
    }
}

#[tauri::command]
pub fn disconnect(app: AppHandle, login: String) -> Result<()> {
    let key = entry(&login)?;
    match key.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => {}
        Err(_) => return Err(error("keyring", "System credential removal failed.")),
    }
    let meta = app.state::<Metadata>();
    meta.set(&format!("github.{login}"), "")?;
    if meta
        .profile()?
        .settings
        .get("github")
        .is_some_and(|value| value == &login)
    {
        meta.set("github", "")?;
    }
    Ok(())
}

#[tauri::command]
pub fn account_select(app: AppHandle, login: String) -> Result<()> {
    let metadata = app.state::<Metadata>();
    if !metadata
        .profile()?
        .settings
        .get(&format!("github.{login}"))
        .is_some_and(|value| !value.is_empty())
    {
        return Err(error(
            "account",
            "Choose an account that has signed in on this device.",
        ));
    }
    metadata.set("github", &login)
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase", tag = "kind")]
pub enum ProviderRequest {
    List {
        page: u16,
    },
    Create {
        name: String,
        description: String,
        private: bool,
        confirmed: bool,
    },
    Pulls {
        slug: String,
    },
    CreatePull {
        slug: String,
        title: String,
        head: String,
        base: String,
        body: String,
        confirmed: bool,
    },
    Releases {
        slug: String,
    },
}
pub(crate) fn active_token(app: &AppHandle) -> Option<String> {
    selected_token(app).ok()
}

fn selected_token(app: &AppHandle) -> Result<String> {
    let settings = app.state::<Metadata>().profile()?.settings;
    let login = settings
        .get("github")
        .filter(|login| !login.is_empty())
        .ok_or_else(|| error("authentication", "Sign in to GitHub."))?;
    if settings
        .get(&format!("github_source.{login}"))
        .is_some_and(|source| source == "cli")
    {
        return github_cli::session_token(app, Some(login));
    }
    entry(login)?.get_password().map_err(|_| {
        error(
            "authentication",
            "Unlock the keyring or reconnect your GitHub account.",
        )
    })
}

fn slug_path(slug: &str) -> Result<String> {
    let valid = |s: &str| {
        !s.is_empty()
            && !matches!(s, "." | "..")
            && s.bytes()
                .all(|b| b.is_ascii_alphanumeric() || b".-_".contains(&b))
    };
    if !slug
        .split_once('/')
        .is_some_and(|(owner, repo)| valid(owner) && valid(repo))
    {
        return Err(error(
            "provider",
            "Enter a GitHub repository as owner/name.",
        ));
    }
    Ok(format!("/repos/{slug}"))
}

#[tauri::command]
pub async fn github_request(app: AppHandle, request: ProviderRequest) -> Result<Value> {
    let token = crate::background(move || selected_token(&app)).await?;
    match request {
        ProviderRequest::List { page } => {
            api(
                &token,
                Method::GET,
                &format!("/user/repos?per_page=50&sort=updated&page={}", page.max(1)),
                None,
            )
            .await
        }
        ProviderRequest::Create {
            name,
            description,
            private,
            confirmed: true,
        } => {
            api(
                &token,
                Method::POST,
                "/user/repos",
                Some(json!({"name":name,"description":description,"private":private})),
            )
            .await
        }
        ProviderRequest::Pulls { slug } => {
            api(
                &token,
                Method::GET,
                &format!("{}/pulls?per_page=50", slug_path(&slug)?),
                None,
            )
            .await
        }
        ProviderRequest::CreatePull {
            slug,
            title,
            head,
            base,
            body,
            confirmed: true,
        } => {
            api(
                &token,
                Method::POST,
                &format!("{}/pulls", slug_path(&slug)?),
                Some(json!({"title":title,"head":head,"base":base,"body":body})),
            )
            .await
        }
        ProviderRequest::Releases { slug } => {
            api(
                &token,
                Method::GET,
                &format!("{}/releases?per_page=50", slug_path(&slug)?),
                None,
            )
            .await
        }
        _ => Err(error("confirmation", "Confirm publishing to GitHub.")),
    }
}
