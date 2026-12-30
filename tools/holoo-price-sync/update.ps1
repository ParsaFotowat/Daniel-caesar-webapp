# Replaces an older holoo-price-sync.ps1 with the new one and keeps your settings (server, database, user, password).
param([switch]$NoRun)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$old  = Join-Path $here 'holoo-price-sync.ps1'
$new  = Join-Path $here 'holoo-price-sync-new.ps1'
$pattern = '(?s)# =+ SETTINGS =+.*?\r?\n# =+(?=\r?\n)'
try {
  if (-not (Test-Path $old)) { throw 'holoo-price-sync.ps1 is not here. Copy these files into the folder of the price program and run update.bat there.' }
  if (-not (Test-Path $new)) { throw 'holoo-price-sync-new.ps1 is missing. Extract the whole zip into this folder.' }
  $utf8 = New-Object System.Text.UTF8Encoding $true
  $oldText = [IO.File]::ReadAllText($old)
  $newText = [IO.File]::ReadAllText($new)
  $mine = [regex]::Match($oldText, $pattern)
  $theirs = [regex]::Match($newText, $pattern)
  if (-not $mine.Success -or -not $theirs.Success) { throw 'The SETTINGS part was not found. Nothing was changed.' }
  $block = $mine.Value
  if ($block -notmatch '(?m)^\s*\$StockColumn') {
    $end = $block.LastIndexOf("`n") + 1
    $block = $block.Substring(0, $end) + "`$StockColumn = 'Exist'        # stock; empty = do not send stock`r`n" + $block.Substring($end)
  }
  $result = $newText.Substring(0, $theirs.Index) + $block + $newText.Substring($theirs.Index + $theirs.Length)
  $backup = Join-Path $here ('holoo-price-sync-old-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.ps1')
  Copy-Item $old $backup
  [IO.File]::WriteAllText($old, $result, $utf8)
  Remove-Item $new
  Write-Host 'Updated. Your settings were kept. Old file saved as:' $backup
  if (-not $NoRun) { & $old -Interactive }
}
catch { Write-Host ('ERROR: ' + $_.Exception.Message); exit 1 }
