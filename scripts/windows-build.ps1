param(
  [string]$BuildTools = 'D:/deko-buildtools-2026',
  [string]$SdkVersion = '10.0.28000.0'
)
$ErrorActionPreference = 'Stop'
$vc = Get-ChildItem -LiteralPath (Join-Path $BuildTools 'VC/Tools/MSVC') -Directory | Sort-Object Name -Descending | Select-Object -First 1
$sdk = Join-Path ${env:ProgramFiles(x86)} 'Windows Kits/10'
if (-not $vc -or -not (Test-Path (Join-Path $sdk "Lib/$SdkVersion"))) { throw 'Install Visual Studio Build Tools and the Windows SDK or use the Developer PowerShell.' }
$env:Path = "$env:USERPROFILE/.cargo/bin;$($vc.FullName)/bin/Hostx64/x64;$sdk/bin/$SdkVersion/x64;$env:Path"
$env:LIB = "$($vc.FullName)/lib/x64;$sdk/Lib/$SdkVersion/ucrt/x64;$sdk/Lib/$SdkVersion/um/x64"
$env:INCLUDE = "$($vc.FullName)/include;$sdk/Include/$SdkVersion/ucrt;$sdk/Include/$SdkVersion/shared;$sdk/Include/$SdkVersion/um"
& "$PSScriptRoot/prepare-github-cli.ps1"
npm.cmd run tauri -- build --bundles nsis -- --locked
exit $LASTEXITCODE
