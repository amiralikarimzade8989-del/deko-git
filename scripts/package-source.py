from pathlib import Path
from subprocess import check_output
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
output = root / "release" / "DeKo-Git-0.1.5-source.zip"
output.parent.mkdir(exist_ok=True)
paths = check_output(["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"], cwd=root)
names = {item.decode("utf-8") for item in paths.split(b"\x00") if item}
with ZipFile(output, "w", ZIP_DEFLATED, compresslevel=8) as package:
    for name in sorted(names):
        file = root / name
        if file.is_file():
            package.write(file, f"DeKo-Git-0.1.5/{name}")
with ZipFile(output) as package:
    assert package.testzip() is None
    assert set(package.namelist()) >= {
        "DeKo-Git-0.1.5/package-lock.json",
        "DeKo-Git-0.1.5/src-tauri/Cargo.lock",
        "DeKo-Git-0.1.5/src/App.tsx",
        "DeKo-Git-0.1.5/src/features/live-tour.tsx",
        "DeKo-Git-0.1.5/src/features/live-tour-steps.ts",
        "DeKo-Git-0.1.5/src/design/live-tour.css",
        "DeKo-Git-0.1.5/public/deku/hero.webp",
        "DeKo-Git-0.1.5/public/deku/welcome.webp",
        "DeKo-Git-0.1.5/src/features/lesson-notes-start.ts",
    }
print(output.name)
