use crate::git::{error, Result};
use rusqlite::{params, Connection};
use serde::Serialize;
use std::{collections::BTreeMap, fs, path::Path, sync::Mutex};

pub mod install;
pub mod integrations;
pub mod snapshots;
pub mod updates;
pub struct Metadata(pub Mutex<Connection>);
fn db_error(e: rusqlite::Error) -> crate::git::Failure {
    error("metadata", e.to_string())
}

#[derive(Serialize)]
pub struct Recent {
    pub path: String,
    pub pinned: bool,
}
#[derive(Serialize)]
pub struct Activity {
    pub time: String,
    pub operation: String,
    pub success: bool,
    pub path: String,
}
#[derive(Serialize)]
pub struct Profile {
    pub settings: BTreeMap<String, String>,
    pub recent: Vec<Recent>,
    pub activity: Vec<Activity>,
}

impl Metadata {
    pub fn open(dir: &Path) -> Result<Self> {
        fs::create_dir_all(dir).map_err(|e| error("metadata", e.to_string()))?;
        let path = dir.join("workspace.sqlite3");
        let existed = path.exists();
        let mut connection = Connection::open(&path).map_err(db_error)?;
        let version: u32 = connection
            .pragma_query_value(None, "user_version", |row| row.get(0))
            .map_err(db_error)?;
        if version > 1 {
            return Err(error(
                "metadata",
                "Update DeKo Git to open this workspace database.",
            ));
        }
        if version < 1 {
            let backup = dir.join("workspace-before-v1.sqlite3");
            if existed && !backup.exists() {
                connection
                    .execute("VACUUM INTO ?1", [backup.to_string_lossy().as_ref()])
                    .map_err(db_error)?;
            }
            let tx = connection.transaction().map_err(db_error)?;
            tx.execute_batch("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
                CREATE TABLE IF NOT EXISTS recent (path TEXT PRIMARY KEY, touched TEXT NOT NULL, pinned INTEGER NOT NULL DEFAULT 0);
                CREATE TABLE IF NOT EXISTS activity (id INTEGER PRIMARY KEY, at TEXT NOT NULL, path TEXT NOT NULL, operation TEXT NOT NULL, success INTEGER NOT NULL);
                PRAGMA user_version=1;").map_err(db_error)?;
            tx.commit().map_err(db_error)?;
        }
        Ok(Self(Mutex::new(connection)))
    }
    fn connection(&self) -> Result<std::sync::MutexGuard<'_, Connection>> {
        self.0
            .lock()
            .map_err(|_| error("metadata", "Workspace database is unavailable."))
    }
    pub fn profile(&self) -> Result<Profile> {
        let conn = self.connection()?;
        let mut query = conn
            .prepare("SELECT key, value FROM settings")
            .map_err(db_error)?;
        let settings = query
            .query_map([], |row| Ok((row.get(0)?, row.get(1)?)))
            .map_err(db_error)?
            .collect::<std::result::Result<_, _>>()
            .map_err(db_error)?;
        let mut query = conn
            .prepare("SELECT path, pinned FROM recent ORDER BY pinned DESC, touched DESC LIMIT 60")
            .map_err(db_error)?;
        let recent = query
            .query_map([], |row| {
                Ok(Recent {
                    path: row.get(0)?,
                    pinned: row.get(1)?,
                })
            })
            .map_err(db_error)?
            .collect::<std::result::Result<_, _>>()
            .map_err(db_error)?;
        let mut query = conn
            .prepare("SELECT at, operation, success, path FROM activity ORDER BY id DESC LIMIT 150")
            .map_err(db_error)?;
        let activity = query
            .query_map([], |row| {
                Ok(Activity {
                    time: row.get(0)?,
                    operation: row.get(1)?,
                    success: row.get(2)?,
                    path: row.get(3)?,
                })
            })
            .map_err(db_error)?
            .collect::<std::result::Result<_, _>>()
            .map_err(db_error)?;
        Ok(Profile {
            settings,
            recent,
            activity,
        })
    }
    pub fn set(&self, key: &str, value: &str) -> Result<()> {
        self.connection()?.execute("INSERT INTO settings VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value=excluded.value", params![key, value]).map_err(db_error)?;
        Ok(())
    }
    pub fn recent(&self, path: &str) -> Result<()> {
        self.connection()?.execute("INSERT INTO recent(path,touched) VALUES (?1,strftime('%Y-%m-%dT%H:%M:%fZ','now')) ON CONFLICT(path) DO UPDATE SET touched=excluded.touched", [path]).map_err(db_error)?;
        Ok(())
    }
    pub fn pin(&self, path: &str, pinned: bool) -> Result<()> {
        self.connection()?
            .execute(
                "UPDATE recent SET pinned=?2 WHERE path=?1",
                params![path, pinned],
            )
            .map_err(db_error)?;
        Ok(())
    }
    pub fn activity(&self, path: &str, operation: &str, success: bool) -> Result<()> {
        let mut conn = self.connection()?;
        let tx = conn.transaction().map_err(db_error)?;
        tx.execute("INSERT INTO activity(at,path,operation,success) VALUES(strftime('%Y-%m-%dT%H:%M:%fZ','now'),?1,?2,?3)", params![path,operation,success]).map_err(db_error)?;
        tx.execute(
            "DELETE FROM activity WHERE id < (SELECT max(id)-999 FROM activity)",
            [],
        )
        .map_err(db_error)?;
        tx.commit().map_err(db_error)
    }
}
