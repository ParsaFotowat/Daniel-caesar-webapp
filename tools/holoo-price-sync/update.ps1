# Replaces an older holoo-price-sync.ps1 with the new one and keeps your settings (server, database, user, password).
param([switch]$NoRun)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path

# Where the price program lives: this folder, the folder above (Windows' "Extract All" makes a subfolder),
# or the path in the scheduled task that runs it every 30 minutes.
function Find-Program {
  $places = @($here, (Split-Path -Parent $here))
  try {
    $xml = (schtasks.exe /Query /TN 'DanielCaesar Price Sync' /XML 2>$null) -join "`n"
    $m = [regex]::Match([Net.WebUtility]::HtmlDecode($xml), '-File\s+"?([^"<]+?holoo-price-sync\.ps1)')
    if ($m.Success) { $places += (Split-Path -Parent $m.Groups[1].Value) }
  } catch { }
  foreach ($p in $places) {
    if ($p) { $f = Join-Path $p 'holoo-price-sync.ps1'; if (Test-Path -LiteralPath $f) { return $f } }
  }
  return $null
}

$new  = Join-Path $here 'holoo-price-sync-new.ps1'
$pattern = '(?s)# =+ SETTINGS =+.*?\r?\n# =+(?=\r?\n)'
try {
  $old = Find-Program
  if (-not $old) {
    Write-Host 'The price program was not found. In Windows, search for holoo-price-sync.ps1, open its folder,'
    $dir = ([string](Read-Host 'copy the folder address, paste it here (right-click) and press Enter')).Trim().Trim('"')
    if ($dir -like '*.ps1') { $dir = Split-Path -Parent $dir }
    if ($dir) { $old = Join-Path $dir 'holoo-price-sync.ps1' }
    if (-not $old -or -not (Test-Path -LiteralPath $old)) { throw 'holoo-price-sync.ps1 is not in that folder. Nothing was changed.' }
  }
  $home2 = Split-Path -Parent $old
  Write-Host 'Price program found in:' $home2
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
  $backup = Join-Path $home2 ('holoo-price-sync-old-' + (Get-Date -Format 'yyyyMMdd-HHmmss') + '.ps1')
  Copy-Item -LiteralPath $old $backup
  [IO.File]::WriteAllText($old, $result, $utf8)
  Write-Host 'Updated. Your settings were kept. Old file saved as:' $backup
  if (-not $NoRun) { & $old -Interactive }
}
catch { Write-Host ('ERROR: ' + $_.Exception.Message); exit 1 }
