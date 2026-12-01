<div align="center">

<img src="docs/art/banner.svg" alt="DeKo Git. Open a folder, review edits, save a version." width="900">

[![Windows x64](docs/art/windows-badge.svg)](https://github.com/amiralikarimzade8989-del/deko-git/releases/latest)
[![English and Persian](docs/art/languages-badge.svg)](#راهنمای-فارسی)
[![MIT license](docs/art/license-badge.svg)](LICENSE)

A bilingual desktop client for Git, with a guide that points to the right button.

[Download the Windows installer](https://github.com/amiralikarimzade8989-del/deko-git/releases/download/v0.1.5/DeKo-Git-0.1.5-windows-x64-setup.exe) · [Website](https://deko-git.vercel.app/) · [سایت فارسی](https://deko-git.vercel.app/fa/) · [Release notes](CHANGELOG.md)

</div>

## What you can do

| | Feature | How it helps |
| --- | --- | --- |
| ![](docs/art/workspace.svg) | **Open a project** | Open a Git folder, start tracking an existing folder, or clone a repository. |
| ![](docs/art/changes.svg) | **Review and save** | Compare edits, select files or individual sections, then save them with a name. |
| ![](docs/art/history.svg) | **Browse versions** | Search your saved versions or see where branches meet in the history graph. |
| ![](docs/art/branches.svg) | **Work on a branch** | Try an idea on a separate work path, then review and combine the changes. |
| ![](docs/art/online.svg) | **Share online** | Use GitHub device sign-in, preview outgoing versions, and send them to a remote when ready. |
| ![](docs/art/tour.svg) | **Learn with Deku** | Follow a 26-step interactive tour and look up detailed examples in the searchable Guide. |

## Get started

1. Download the Windows x64 installer from [GitHub Releases](https://github.com/amiralikarimzade8989-del/deko-git/releases/latest). Git and Microsoft Edge WebView2 are required.
2. Run the installer and open **DeKo Git** from the Start menu.
3. Choose **Take the tour** on Home. Deku highlights the actual buttons for opening a project, saving versions, working on branches, and connecting GitHub.
4. Choose **Open project** to get to work. Review the trust prompt for folders you know. You can work locally without a GitHub account or an internet connection.

The Windows installer bundles the official GitHub CLI for browser-based device sign-in. On Linux, install the official `gh` CLI to use GitHub tools. The app uses the system credential store.

![Interactive tour showing the Choose a folder button in DeKo Git](website/tour-en.png)

## راهنمای فارسی

<div dir="rtl">

<strong>دکو گیت</strong> یک برنامهٔ دسکتاپ برای باز کردن پروژه، دیدن تغییرات و ذخیرهٔ نسخه با گیت است. تور زندهٔ دِکو در ۲۶ مرحله با کادر و فلش به دکمه‌های واقعی اشاره می‌کند.

<ol>
  <li><a href="https://github.com/amiralikarimzade8989-del/deko-git/releases/latest">نصاب ویندوز ۶۴ بیتی</a> را بگیرید و اجرا کنید. برنامه به Git و Microsoft Edge WebView2 نیاز دارد.</li>
  <li>دکو گیت را از منوی Start باز کنید. اگر رابط انگلیسی است، در نوار بالا روی «فارسی» بزنید.</li>
  <li>از صفحهٔ خانه «تور با دِکو» را بزنید. برای مرور جداگانهٔ هر موضوع، وارد «راهنما» شوید.</li>
  <li>یک پوشهٔ پروژه باز کنید، فایل‌های دلخواه را تیک بزنید و برای نسخه نام بنویسید. اتصال گیت‌هاب برای کار محلی اختیاری است.</li>
</ol>

</div>

![تور فارسی دکو گیت با فلش روی دکمهٔ انتخاب پوشه](website/tour-fa.png)

## Build

Install Node.js 24, Rust stable, and Git 2.43 or later. Windows builds require Visual Studio C++ Build Tools, the Windows SDK, and WebView2. Run `./scripts/prepare-github-cli.ps1` before building on Windows. On Ubuntu 24.04, install `build-essential`, `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libayatana-appindicator3-dev`, `librsvg2-dev`, `patchelf`, `libxdo-dev`, and `libdbus-1-dev`.

```sh
npm ci
npm run tauri -- dev
npm run build
npm test
npx playwright install chromium
npm run test:e2e
cargo test --manifest-path src-tauri/Cargo.toml --locked --release
```

Package Windows with `npm run tauri -- build --bundles nsis -- --locked`. For Debian and AppImage builds, use `npm run tauri -- build --bundles deb,appimage -- --locked`. Find installers under `src-tauri/target/release/bundle`. Build the static bilingual website with `node scripts/website.mjs`.

The optional build environment variables `DEKO_UPDATE_URL`, `DEKO_UPDATE_PUBLIC_KEY`, and `DEKO_RELEASES_URL` configure signed updates. See the [Tauri updater guide](https://v2.tauri.app/plugin/updater/) for packaging signed update assets.

## Project documents

[Architecture](docs/architecture.md) · [Commands](docs/command-matrix.md) · [Acceptance and limits](docs/requirements.md) · [Contributing](CONTRIBUTING.md) · [Privacy](PRIVACY.md) · [License](LICENSE)

DeKo Git is an independent project. The Izuku Midoriya (Deku) illustrations are fan art. See the [asset manifest](public/assets-manifest.json) for provenance.
