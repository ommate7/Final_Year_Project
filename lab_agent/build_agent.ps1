$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
python -m PyInstaller --onefile --name lab_agent launcher.py
if ($LASTEXITCODE -ne 0) { throw 'Build failed' }
