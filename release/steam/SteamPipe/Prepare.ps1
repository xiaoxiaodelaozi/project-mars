# Generates a local VDF only. This script neither signs in nor runs SteamCMD.
# Run from the extracted kit with your own Steamworks App ID and Windows depot.
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)][ValidateRange(1,2147483647)][int] $AppId,
    [Parameter(Mandatory = $true)][ValidateRange(1,2147483647)][int] $DepotId,
    [switch] $UploadBuild
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$source = (Get-Item -LiteralPath (Join-Path $root 'windows') -Force)
if (-not $source.PSIsContainer -or ($source.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
    throw 'Expected the actual windows directory from the unpacked release.'
}
$payload = $source.FullName
$manifest = Join-Path $PSScriptRoot 'payload.sha256'
$expected = @{}
foreach ($line in [IO.File]::ReadAllLines($manifest)) {
    if ($line -notmatch '^([a-f0-9]{64})  ([\w./-]+)$') { throw "Invalid manifest entry: $line" }
    $key = $Matches[2]
    $digest = $Matches[1]
    if ($key.StartsWith('/') -or $key.Contains('..') -or $expected.ContainsKey($key)) { throw "Invalid path: $key" }
    $expected[$key] = $digest
}
foreach ($required in @('ProjectMars.exe','resources/app/index.html','resources/app/package.json','resources/app/save-store.cjs','LICENSE','LICENSES.chromium.html')) {
    if (-not $expected.ContainsKey($required)) { throw "Incomplete manifest: $required" }
}
function Confirm-MarsPayload([string] $Folder) {
    foreach ($item in Get-ChildItem -LiteralPath $Folder -Force) {
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Unexpected reparse point: $item" }
        if ($item.PSIsContainer) { Confirm-MarsPayload $item.FullName; continue }
        $rel = $item.FullName.Substring($payload.Length + 1).Replace('\','/')
        if (-not $expected.ContainsKey($rel)) { throw "Unexpected file: $rel" }
        $actual = (Get-FileHash -Algorithm SHA256 -LiteralPath $item.FullName).Hash
        if ($actual -ne $expected[$rel]) { throw "Modified file: $rel" }
        $expected.Remove($rel)
    }
}
$count = $expected.Count
Confirm-MarsPayload $payload
if ($expected.Count -ne 0) { throw ('Missing file(s): ' + ($expected.Keys -join ', ')) }
$pkg = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $payload 'resources\app\package.json') | ConvertFrom-Json
if ($pkg.version -notmatch '^\d+\.\d+\.\d+$') { throw 'Unexpected version' }
$version = $pkg.version
$mode = if ($UploadBuild) { 'upload' } else { 'preview' }
$preview = if ($UploadBuild) { '0' } else { '1' }
$work = Join-Path $root 'SteamPipe-local'
$output = Join-Path $work ("cache-$AppId-$DepotId")
foreach ($folder in @($work,$output)) {
    $folderInfo = [IO.Directory]::CreateDirectory($folder)
    if ($folderInfo.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Unexpected link: $folder" }
}
$contentRoot = $payload.Replace('\','/')
$buildOutput = $output.Replace('\','/')
$file = Join-Path $work ("app-$AppId-$DepotId-$mode.vdf")
$vdf = @"
"AppBuild"
{
    "AppID" "$AppId"
    "Desc" "Project Mars $version Win64"
    "ContentRoot" "$contentRoot"
    "BuildOutput" "$buildOutput"
    "Preview" "$preview"
    "Depots"
    {
        "$DepotId"
        {
            "FileMapping"
            {
                "LocalPath" "*"
                "DepotPath" "."
                "Recursive" "1"
            }
        }
    }
}
"@
[IO.File]::WriteAllText($file, $vdf, [Text.UTF8Encoding]::new($false))
Write-Output "Verified $count payload files. App $AppId, depot $DepotId, $mode."
Write-Output $file
Write-Output 'No Steam command has been executed. No branch was selected.'
