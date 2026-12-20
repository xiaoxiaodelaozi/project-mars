# Dot-source in a dedicated build shell. Changes only this process and its children.
& {
    $ErrorActionPreference = 'Stop'
    $work = (Resolve-Path -LiteralPath (Split-Path -Parent $PSScriptRoot)).Path
    $drive = [IO.Path]::GetPathRoot($work)
    if ($drive -notmatch '^[a-zA-Z]:\\$' -or $drive -ieq 'C:\') {
        throw 'Use an unpacked project on a local drive other than C:.'
    }
    $dir = Join-Path $work 'output\work'
    function New-MarsWorkFolder([string]$relative) {
        $path = [IO.Path]::GetFullPath((Join-Path $dir $relative))
        if (-not $path.StartsWith("$work\",[StringComparison]::OrdinalIgnoreCase)) { throw $path }
        $level = $drive
        foreach ($node in $path.Substring(3).Split('\')) {
            $level = Join-Path $level $node
            if (-not [IO.Directory]::Exists($level)) { [void][IO.Directory]::CreateDirectory($level) }
            if (([IO.File]::GetAttributes($level) -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
                throw "Use a physical directory for project output. Check $level"
            }
        }
        return $path
    }

    $tmp = New-MarsWorkFolder 'temp'
    $profilePath = New-MarsWorkFolder 'profile'
    $env:TEMP = $tmp
    $env:TMP = $tmp
    $env:TMPDIR = $tmp
    $env:HOME = $profilePath
    $env:USERPROFILE = $profilePath
    $env:HOMEDRIVE = $drive.Substring(0,2)
    $env:HOMEPATH = $profilePath.Substring(2)
    $env:APPDATA = New-MarsWorkFolder 'profile\AppData\Roaming'
    $env:LOCALAPPDATA = New-MarsWorkFolder 'profile\AppData\Local'
    $env:XDG_CACHE_HOME = New-MarsWorkFolder 'cache'
    $env:XDG_DATA_HOME = New-MarsWorkFolder 'data'
    $env:XDG_CONFIG_HOME = New-MarsWorkFolder 'config'
    $env:NPM_CONFIG_CACHE = New-MarsWorkFolder 'cache\npm'
    $env:NPM_CONFIG_USERCONFIG = Join-Path $profilePath '.npmrc'
    $env:NPM_CONFIG_UPDATE_NOTIFIER = 'false'
    $env:PIP_CACHE_DIR = New-MarsWorkFolder 'cache\pip'
    $env:PIP_DISABLE_PIP_VERSION_CHECK = '1'
    $env:UV_CACHE_DIR = New-MarsWorkFolder 'cache\uv'
    $env:UV_PYTHON_INSTALL_DIR = New-MarsWorkFolder 'python'
    $env:PYTHONPYCACHEPREFIX = New-MarsWorkFolder 'cache\pycache'
    $env:PYTHONUSERBASE = New-MarsWorkFolder 'profile\python'
    $env:PYTHONDONTWRITEBYTECODE = '1'
    $env:HF_HOME = New-MarsWorkFolder 'cache\huggingface'
    $env:HF_HUB_CACHE = New-MarsWorkFolder 'cache\huggingface\hub'
    $env:HUGGINGFACE_HUB_CACHE = $env:HF_HUB_CACHE
    $env:TORCH_HOME = New-MarsWorkFolder 'cache\torch'
    $env:CUDA_CACHE_PATH = New-MarsWorkFolder 'cache\cuda'
    $env:NUMBA_CACHE_DIR = New-MarsWorkFolder 'cache\numba'
    $env:MPLCONFIGDIR = New-MarsWorkFolder 'cache\matplotlib'
    $env:ELECTRON_CACHE = New-MarsWorkFolder 'cache\electron'
    $env:ELECTRON_BUILDER_CACHE = New-MarsWorkFolder 'cache\electron-builder'
    $env:PLAYWRIGHT_BROWSERS_PATH = New-MarsWorkFolder 'browsers'
    $env:PSModuleAnalysisCachePath = Join-Path $env:LOCALAPPDATA 'PSModuleAnalysisCache'
    $env:DOTNET_CLI_HOME = $profilePath
    $env:MARS_WORK = $dir
}
