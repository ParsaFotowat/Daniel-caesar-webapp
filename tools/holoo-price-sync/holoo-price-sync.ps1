# Daniel Caesar - sends Holoo sale prices and stock to daniel-caesar.com
# Reads ARTICLE.Sel_Price and ARTICLE.Exist (stock) for every barcode that starts with 2600000 and posts it to the site.
# The site adds the markup set in the staff panel and shows the price in toman.
# Holoo's database is only READ (SELECT); nothing in Holoo is changed.
param([switch]$Interactive)   # run-now.bat passes -Interactive so the script may ask for the key

# ===================== SETTINGS =====================
$SqlServer   = '.\HOLOO'      # SQL Server of Holoo, e.g. .\HOLOO  or  (local)  or  .\SQLEXPRESS  or  PC-NAME\HOLOO
$Database    = 'Holoo1'       # Holoo database name (see it in SQL Server Management Studio)
$SqlUser     = ''             # empty = Windows login; otherwise e.g. sa
$SqlPassword = ''
$PriceColumn = 'Sel_Price'    # sale price 1
$StockColumn = 'Exist'        # stock; empty = do not send stock
$CodeColumn  = 'auto'         # column holding 2600000xxx codes; 'auto' finds it by itself
$SiteUrl     = 'https://daniel-caesar.com'
$SyncKey     = ''             # leave empty: run-now.bat asks for the key once and keeps it in sync-key.txt
# ====================================================

$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$log  = Join-Path $here 'sync-log.txt'

function Write-Log([string]$msg) {
  $line = (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '  ' + $msg
  Write-Host $line
  Add-Content -Path $log -Value $line
  # keep the log short
  $all = @(Get-Content -Path $log)
  if ($all.Count -gt 1000) { $all[($all.Count - 500)..($all.Count - 1)] | Set-Content -Path $log }
}

function Open-Holoo {
  if ($SqlUser) { $cs = "Server=$SqlServer;Database=$Database;User ID=$SqlUser;Password=$SqlPassword;Connect Timeout=20" }
  else          { $cs = "Server=$SqlServer;Database=$Database;Integrated Security=True;Connect Timeout=20" }
  $c = New-Object System.Data.SqlClient.SqlConnection $cs
  $c.Open()
  return $c
}

function Invoke-Scalar($conn, [string]$sql) {
  $cmd = $conn.CreateCommand(); $cmd.CommandText = $sql; $cmd.CommandTimeout = 60
  return $cmd.ExecuteScalar()
}

function Find-CodeColumn($conn) {
  # The column whose values look like 2600000xxx in most rows.
  $cmd = $conn.CreateCommand()
  $cmd.CommandText = "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ARTICLE' AND DATA_TYPE IN ('char','nchar','varchar','nvarchar','bigint','numeric','decimal')"
  $r = $cmd.ExecuteReader(); $cols = @(); while ($r.Read()) { $cols += $r.GetString(0) }; $r.Close()
  $best = $null; $bestN = 0
  foreach ($col in $cols) {
    try { $n = [int](Invoke-Scalar $conn "SELECT COUNT(*) FROM ARTICLE WHERE LTRIM(RTRIM(CAST([$col] AS NVARCHAR(50)))) LIKE N'2600000%'") } catch { $n = 0 }
    if ($n -gt $bestN) { $best = $col; $bestN = $n }
  }
  if (-not $best) { throw "No column in ARTICLE holds 2600000... codes. Set `$CodeColumn by hand." }
  Write-Log "Code column found: $best ($bestN rows)"
  return $best
}

try {
  # The key: from this file, else sync-key.txt, else ask once (run-now.bat) and remember it.
  $keyFile = Join-Path $here 'sync-key.txt'
  $SyncKey = ([string]$SyncKey).Trim().Trim("'").Trim('"')
  if (-not $SyncKey -or $SyncKey -like 'PASTE-*') {
    $SyncKey = ''
    if (Test-Path $keyFile) { $SyncKey = ([string](Get-Content $keyFile | Select-Object -First 1)).Trim() }
  }
  if (-not $SyncKey -and $Interactive) {
    $SyncKey = ([string](Read-Host 'Paste the sync key from the staff panel (right-click to paste) and press Enter')).Trim().Trim("'").Trim('"')
    if ($SyncKey) { Set-Content -Path $keyFile -Value $SyncKey; Write-Log "Key saved in $keyFile" }
  }
  if (-not $SyncKey) { throw "No sync key. Run run-now.bat and paste the key from the staff panel. (script: $($MyInvocation.MyCommand.Path))" }
  try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]3072 } catch { }  # TLS 1.2

  $conn = Open-Holoo
  $col = $CodeColumn
  if ($col -eq 'auto') {
    $cache = Join-Path $here 'code-column.txt'
    if (Test-Path $cache) { $col = (Get-Content $cache | Select-Object -First 1).Trim() }
    else { $col = Find-CodeColumn $conn; Set-Content -Path $cache -Value $col }
  }

  # Stock is optional: if the column is not there, prices are still sent.
  $stockSql = ''
  if ($StockColumn) {
    $has = [int](Invoke-Scalar $conn ("SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'ARTICLE' AND UPPER(COLUMN_NAME) = UPPER(N'" + $StockColumn.Replace("'", "''") + "')"))
    if ($has -gt 0) { $stockSql = ", CAST([$StockColumn] AS DECIMAL(20,3)) AS q" }
    else { Write-Log "WARNING: ARTICLE has no column '$StockColumn', so stock is not sent." }
  }

  $cmd = $conn.CreateCommand(); $cmd.CommandTimeout = 120
  $cmd.CommandText = "SELECT LTRIM(RTRIM(CAST([$col] AS NVARCHAR(50)))) AS b, CAST([$PriceColumn] AS DECIMAL(20,0)) AS p$stockSql FROM ARTICLE WHERE LTRIM(RTRIM(CAST([$col] AS NVARCHAR(50)))) LIKE N'2600000%'"
  $r = $cmd.ExecuteReader()
  $inv = [Globalization.CultureInfo]::InvariantCulture
  $prices = @{}; $stock = @{}
  while ($r.Read()) {
    $b = [string]$r.GetValue(0)
    if ($b -notmatch '^\d{6,20}$' -or $r.IsDBNull(1)) { continue }
    $prices[$b] = ([decimal]$r.GetValue(1)).ToString('0', $inv)
    if ($stockSql -and -not $r.IsDBNull(2)) { $stock[$b] = ([decimal]$r.GetValue(2)).ToString('0.###', $inv) }
  }
  $r.Close(); $conn.Close()

  $parts = @()
  foreach ($k in $prices.Keys) {
    $q = ''
    if ($stock.ContainsKey($k)) { $q = ',"q":' + $stock[$k] }
    $parts += '{"b":"' + $k + '","p":' + $prices[$k] + $q + '}'
  }
  $json = '{"prices":[' + ($parts -join ',') + ']}'

  $wc = New-Object System.Net.WebClient
  $wc.Encoding = [Text.Encoding]::UTF8
  $wc.Headers.Add('Content-Type', 'application/json; charset=utf-8')
  $wc.Headers.Add('X-DC', '1')
  $wc.Headers.Add('X-DC-Key', $SyncKey)
  $resp = $wc.UploadString(($SiteUrl.TrimEnd('/') + '/api/index.php?a=sync_prices'), 'POST', $json)
  Write-Log ("OK: read " + $prices.Count + " prices and " + $stock.Count + " stock figures from Holoo, site answered " + $resp)
  exit 0
}
catch {
  Write-Log ("ERROR: " + $_.Exception.Message)
  exit 1
}
