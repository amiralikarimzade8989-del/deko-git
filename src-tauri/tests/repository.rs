use deko_git::git::{
    discover,
    operations::{operate, Request},
    parse_status, simple, snapshot,
};
use serde_json::{json, Value};
use std::{fs, path::Path, sync::atomic::AtomicBool};
use tempfile::TempDir;

fn run(root: &Path, args: &[&str]) -> String {
    simple(Some(root), args).unwrap_or_else(|error| panic!("{args:?}: {error:?}"))
}
fn request(value: Value) -> Request {
    serde_json::from_value(value).unwrap()
}
fn apply(root: &Path, value: Value) -> String {
    operate(root, request(value), &AtomicBool::new(false))
        .unwrap()
        .text
}
fn fixture() -> TempDir {
    let dir = TempDir::new().unwrap();
    run(dir.path(), &["init", "-b", "main", "--template="]);
    apply(
        dir.path(),
        json!({"kind":"setIdentity","a":"DeKo Test","b":"fixture@example.invalid","confirmed":true}),
    );
    run(
        dir.path(),
        &["config", "--local", "commit.gpgsign", "false"],
    );
    run(dir.path(), &["config", "--local", "core.autocrlf", "false"]);
    dir
}
fn save(dir: &Path, name: &str, data: &str, summary: &str) {
    fs::write(dir.join(name), data).unwrap();
    apply(dir, json!({"kind":"stage","paths":[name]}));
    apply(dir, json!({"kind":"commit","a":summary,"confirmed":true}));
}

#[test]
fn opens_empty_and_saves_unicode_with_leading_dash() {
    let dir = fixture();
    let (root, bare) = discover(dir.path()).unwrap();
    assert!(!bare);
    assert!(root.ends_with(dir.path().file_name().unwrap()));
    let empty = snapshot(&root, false, &AtomicBool::new(false)).unwrap();
    assert_eq!(empty.branch.as_deref(), Some("main"));
    assert!(empty.oid.is_none());
    let path = "-نسخه ۱.txt";
    fs::write(root.join(path), "hello\n").unwrap();
    let changes = snapshot(&root, false, &AtomicBool::new(false)).unwrap();
    assert_eq!(changes.files[0].path, path);
    assert_eq!(changes.files[0].worktree, '?');
    apply(&root, json!({"kind":"stage","paths":[path]}));
    apply(&root, json!({"kind":"unstage","paths":[path]}));
    assert_eq!(
        snapshot(&root, false, &AtomicBool::new(false))
            .unwrap()
            .files[0]
            .worktree,
        '?'
    );
    save(&root, path, "hello\n", "First saved version");
    let result = apply(&root, json!({"kind":"history"}));
    assert!(result.contains("First saved version"));
    assert_eq!(result.split_terminator('\0').count(), 6);
    let end = snapshot(&root, false, &AtomicBool::new(false)).unwrap();
    assert!(end.oid.is_some());
    assert!(end.files.is_empty());
    assert!(operate(
        &root,
        request(json!({"kind":"stage","paths":["../private"]})),
        &AtomicBool::new(false)
    )
    .is_err());
}

#[test]
fn branch_merge_conflict_and_abort_confirmation() {
    let fixture = fixture();
    let root = fixture.path();
    save(root, "note.txt", "base\n", "Base");
    apply(
        root,
        json!({"kind":"branch","a":"draft","checked":true,"confirmed":true}),
    );
    save(root, "note.txt", "draft\n", "Draft");
    apply(root, json!({"kind":"switch","a":"main","confirmed":true}));
    save(root, "note.txt", "main\n", "Main");
    let result = operate(
        root,
        request(json!({"kind":"merge","a":"draft","confirmed":true})),
        &AtomicBool::new(false),
    );
    assert!(result.is_err());
    let conflict = snapshot(root, false, &AtomicBool::new(false)).unwrap();
    assert_eq!(conflict.state, "merging");
    assert!(conflict.files[0].conflict);
    assert!(operate(
        root,
        request(json!({"kind":"abort","a":"merge"})),
        &AtomicBool::new(false)
    )
    .is_err());
    apply(
        root,
        json!({"kind":"resolve","a":"note.txt","b":"edit","text":"main + draft\n","confirmed":true}),
    );
    apply(
        root,
        json!({"kind":"continue","a":"merge","confirmed":true}),
    );
    let merged = snapshot(root, false, &AtomicBool::new(false)).unwrap();
    assert_eq!(merged.state, "idle");
    assert_eq!(
        fs::read_to_string(root.join("note.txt")).unwrap(),
        "main + draft\n"
    );
    assert_eq!(
        run(root, &["rev-list", "--parents", "-1", "HEAD"])
            .split_whitespace()
            .count(),
        3
    );
}

#[test]
fn staged_hunks_leave_other_changes_and_hard_reset_keeps_recovery_ref() {
    let fixture = fixture();
    let root = fixture.path();
    let lines = (0..35)
        .map(|i| format!("line {i:02}\n"))
        .collect::<String>();
    save(root, "notes.txt", &lines, "Base");
    let base = run(root, &["rev-parse", "HEAD"]).trim().to_owned();
    let changed = lines.replace("line 01", "start").replace("line 33", "end");
    fs::write(root.join("notes.txt"), changed).unwrap();
    apply(root, json!({"kind":"stageHunk","a":"notes.txt","index":0}));
    let cached = run(root, &["diff", "--cached"]);
    assert!(cached.contains("+start"));
    assert!(!cached.contains("+end"));
    apply(
        root,
        json!({"kind":"commit","a":"Partial","confirmed":true}),
    );
    let partial = run(root, &["rev-parse", "HEAD"]).trim().to_owned();
    assert!(apply(
        root,
        json!({"kind":"reset","a":base,"b":"hard","confirmed":true})
    )
    .contains("Recovery ref"));
    assert_eq!(
        run(
            root,
            &["rev-parse", &format!("refs/deko/recovery/{partial}")]
        )
        .trim(),
        partial
    );
    assert_eq!(fs::read_to_string(root.join("notes.txt")).unwrap(), lines);
}

#[test]
fn detached_status_and_unknown_repository_preserve_state() {
    let fixture = fixture();
    let root = fixture.path();
    save(root, "readme.txt", "Initial", "Initial version");
    run(root, &["switch", "--detach", "HEAD"]);
    let status = snapshot(root, false, &AtomicBool::new(false)).unwrap();
    assert!(status.branch.is_none());
    assert!(status.oid.is_some());
    assert!(discover(TempDir::new().unwrap().path()).is_err());
}

#[test]
fn status_keeps_rename_paths_and_embedded_newlines() {
    let input = "# branch.head main\0# branch.ab +2 -1\0? line\nbreak\x002 R. N... 100644 100644 100644 aaa bbb R100 new name\0old name\0";
    let snapshot = parse_status(input);
    assert_eq!((snapshot.ahead, snapshot.behind), (2, 1));
    assert_eq!(snapshot.files[0].path, "line\nbreak");
    assert_eq!(snapshot.files[1].original.as_deref(), Some("old name"));
}
