use serde::Serialize;

#[derive(Debug, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Snapshot {
    pub branch: Option<String>,
    pub oid: Option<String>,
    pub upstream: Option<String>,
    pub ahead: u32,
    pub behind: u32,
    pub stashes: u32,
    pub last_fetch: Option<u64>,
    pub state: String,
    pub files: Vec<Change>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Change {
    pub path: String,
    pub original: Option<String>,
    pub index: char,
    pub worktree: char,
    pub conflict: bool,
}

pub fn parse_status(value: &str) -> Snapshot {
    let mut result = Snapshot::default();
    let mut records = value.split_terminator('\0');
    while let Some(record) = records.next() {
        if let Some(header) = record.strip_prefix("# ") {
            let Some((key, value)) = header.split_once(' ') else {
                continue;
            };
            match key {
                "branch.head" if value != "(detached)" => result.branch = Some(value.into()),
                "branch.oid" if value != "(initial)" => result.oid = Some(value.into()),
                "branch.upstream" => result.upstream = Some(value.into()),
                "branch.ab" => {
                    if let Some((ahead, behind)) = value.split_once(' ') {
                        result.ahead = ahead.trim_start_matches('+').parse().unwrap_or(0);
                        result.behind = behind.trim_start_matches('-').parse().unwrap_or(0);
                    }
                }
                "stash" => result.stashes = value.parse().unwrap_or(0),
                _ => {}
            }
            continue;
        }
        let mut fields = match record.as_bytes().first() {
            Some(b'1') => record.splitn(9, ' '),
            Some(b'2') => record.splitn(10, ' '),
            Some(b'u') => record.splitn(11, ' '),
            Some(b'?') => {
                if let Some(path) = record.strip_prefix("? ") {
                    result.files.push(Change {
                        path: path.into(),
                        original: None,
                        index: '.',
                        worktree: '?',
                        conflict: false,
                    });
                }
                continue;
            }
            _ => continue,
        };
        let kind = fields.next().unwrap_or_default();
        let original = if kind == "2" {
            records.next().map(str::to_owned)
        } else {
            None
        };
        let mut codes = fields.next().unwrap_or_default().chars();
        let (Some(index), Some(worktree), Some(path)) = (codes.next(), codes.next(), fields.last())
        else {
            continue;
        };
        result.files.push(Change {
            path: path.into(),
            original,
            index,
            worktree,
            conflict: kind == "u",
        });
    }
    result
}
