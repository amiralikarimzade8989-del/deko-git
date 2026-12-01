# DeKo Git

DeKo Git is a free, open-source desktop workspace for real Git repositories. The application runs locally and supports English and Persian. It uses your installed Git for versions, work paths, changes, and remotes.

## Install and start

On first launch, **Tour with DeKo** shows how to open a folder, save versions, use work paths, and connect GitHub. The tour and 26 searchable lessons can be opened again from **Guide**. Each lesson identifies the exact screen, gives a worked example, describes the expected result, and explains what to check if an action fails. Tips beside each workspace screen open the relevant lesson.

The app includes newly generated fan illustrations of Izuku Midoriya (Deku), a character from *My Hero Academia*. DeKo Git is an independent Git client. Artwork prompts and provenance are in [the asset manifest](public/assets-manifest.json).

- Windows x64. Run the NSIS installer and start **DeKo Git** from the Start menu. Microsoft Edge WebView2 and Git are required.
- Linux x64. Build the Debian package or AppImage using the instructions below. Use a distribution with WebKitGTK 4.1 and a desktop Secret Service for GitHub sign-in.
- Choose a folder to start working locally. GitHub sign-in is optional for local work. The Windows installer includes a verified copy of the official GitHub CLI for the device-code flow. On Linux, make the official GitHub CLI available as `gh`. Enter the one-time code in your browser and return to DeKo Git. No OAuth Client ID is needed.
- Open or create a folder. Review trust for existing repositories, select changes, enter a summary, and choose **Save version**. Open **Online copies** to manage transfers. Local work is available offline.

## Build

Install Node.js 24, Rust stable, and Git 2.43 or later. On Windows, run `./scripts/prepare-github-cli.ps1` before building or running native Cargo tests. On Windows, use Visual Studio C++ Build Tools, Windows SDK and WebView2. On Ubuntu 24.04, install `build-essential`, `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libayatana-appindicator3-dev`, `librsvg2-dev`, `patchelf`, `libxdo-dev` and `libdbus-1-dev`.

```sh
npm ci
npm run tauri -- dev
npm run build
npm test
cargo test --manifest-path src-tauri/Cargo.toml --locked
npx playwright install chromium
npm run test:e2e
```

Use `npm run tauri -- build --bundles nsis -- --locked` on Windows or `npm run tauri -- build --bundles deb,appimage -- --locked` on Linux. The bundler writes files to `src-tauri/target/release/bundle`.

The optional build environment variables `DEKO_UPDATE_URL`, `DEKO_UPDATE_PUBLIC_KEY`, and `DEKO_RELEASES_URL` configure signed updates. Updater packages require the separate Tauri signing private key in a protected build environment. Build signed update artifacts with a Tauri config overlay setting `bundle.createUpdaterArtifacts` and publish the signed assets with an HTTPS update JSON. Code-signing certificates and third-party hosting are optional and may cost money.

## Project documents

- [Architecture](docs/architecture.md)
- [Contributing and testing](CONTRIBUTING.md)
- [Command coverage](docs/command-matrix.md)
- [Acceptance and limits](docs/requirements.md)
- [Privacy](PRIVACY.md)
- [Release notes](CHANGELOG.md)
- [Product site](website/index.html)

See the [official Tauri prerequisites](https://v2.tauri.app/start/prerequisites/), [Tauri updater guide](https://v2.tauri.app/plugin/updater/) and [GitHub Device Flow guide](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps#device-flow).
