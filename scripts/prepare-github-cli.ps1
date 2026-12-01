$ErrorActionPreference = 'Stop'
if (-not $IsWindows -and $env:OS -ne 'Windows_NT') { return }
$version = '2.106.0'
$expected = 'D406F442CA0BAA3D3E9C695E9CDED1AA48E67DAD3294B8947E5AB84F980B4844'
$root = Split-Path -Parent $PSScriptRoot
$target = Join-Path $root 'src-tauri/vendor/github-cli'
$archive = Join-Path ([IO.Path]::GetTempPath()) "deko-gh-$version/windows.zip"
[IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($archive)) | Out-Null
if (-not (Test-Path -LiteralPath $archive) -or (Get-FileHash -LiteralPath $archive).Hash -ne $expected) {
    curl.exe --fail --location --silent --show-error "https://github.com/cli/cli/releases/download/v$version/gh_${version}_windows_amd64.zip" -o $archive
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
if ((Get-FileHash -LiteralPath $archive).Hash -ne $expected) { throw 'GitHub CLI archive checksum mismatch.' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
[IO.Directory]::CreateDirectory($target) | Out-Null
$zip = [IO.Compression.ZipFile]::OpenRead($archive)
try {
    $executable = $zip.Entries | Where-Object Name -eq 'gh.exe' | Select-Object -First 1
    if (-not $executable) { throw 'GitHub CLI archive does not contain gh.exe.' }
    [IO.Compression.ZipFileExtensions]::ExtractToFile($executable, (Join-Path $target 'gh.exe'), $true)
    $license = $zip.Entries | Where-Object { $_.Name -match '^LICENSE(\.txt)?$' } | Select-Object -First 1
    if ($license) { [IO.Compression.ZipFileExtensions]::ExtractToFile($license, (Join-Path $target 'LICENSE.txt'), $true) }
    else {
        curl.exe --fail --location --silent --show-error "https://raw.githubusercontent.com/cli/cli/v$version/LICENSE" -o (Join-Path $target 'LICENSE.txt')
        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    }
} finally { $zip.Dispose() }
