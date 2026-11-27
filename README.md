# DeKo Git

DeKo Git is a free, open-source desktop workspace for real Git repositories. The application runs locally and supports English and Persian. It uses your installed Git for versions, work paths, changes, and remotes.

## Install and start

- Windows x64. Run the NSIS installer and start **DeKo Git** from the Start menu. Microsoft Edge WebView2 and Git are required.
- Linux x64. Build the Debian package or AppImage using the instructions below. Use a distribution with WebKitGTK 4.1 and a desktop Secret Service for GitHub sign-in.
- First setup requires GitHub sign-in. If the release was built without a public OAuth Client ID, register a GitHub OAuth App, enable Device Flow, and enter its public Client ID in **OAuth configuration**. Repository tooling requests GitHub repository access and read access to your profile. Git HTTPS and SSH credentials are managed by the installed Git tools.
- Open or create a folder. Review trust for existing repositories, select changes, enter a summary, and choose **Save version**. Open **Online copies** to manage transfers. After onboarding, local work can continue offline.

## Build

Install Node.js 24, Rust stable, and Git 2.43 or later. On Windows, use Visual Studio C++ Build Tools, Windows SDK and WebView2. On Ubuntu 24.04, install `build-essential`, `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `libayatana-appindicator3-dev`, `librsvg2-dev`, `patchelf`, `libxdo-dev` and `libdbus-1-dev`.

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

The optional build environment variables `DEKO_GITHUB_CLIENT_ID`, `DEKO_UPDATE_URL`, `DEKO_UPDATE_PUBLIC_KEY`, and `DEKO_RELEASES_URL` configure GitHub onboarding and updates. Updater packages require the separate Tauri signing private key in a protected build environment. Build signed update artifacts with a Tauri config overlay setting `bundle.createUpdaterArtifacts` and publish the signed assets with an HTTPS update JSON. Code-signing certificates and third-party hosting are optional and may cost money.

## Project documents

- [Architecture](docs/architecture.md)
- [Contributing and testing](CONTRIBUTING.md)
- [Command coverage](docs/command-matrix.md)
- [Acceptance and limits](docs/requirements.md)
- [Privacy](PRIVACY.md)
- [Release notes](CHANGELOG.md)
- [Product site](website/index.html)

See the [official Tauri prerequisites](https://v2.tauri.app/start/prerequisites/), [Tauri updater guide](https://v2.tauri.app/plugin/updater/) and [GitHub Device Flow guide](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps#device-flow).
