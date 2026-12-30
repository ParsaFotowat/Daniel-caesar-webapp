<?php
// Shared helpers for the warranty API. Not reachable from the web (see .htaccess).
declare(strict_types=1);

if (!defined('DC_API')) { http_response_code(404); exit; }

// PHP 7.4 hosts: small polyfills so the API also runs there (PHP 8 is recommended).
if (!function_exists('str_starts_with')) {
  function str_starts_with(string $h, string $n): bool { return strncmp($h, $n, strlen($n)) === 0; }
}
if (!function_exists('mb_substr')) {
  function mb_substr(string $s, int $start, ?int $len = null): string {
    preg_match_all('/./us', $s, $m);
    return implode('', array_slice($m[0], $start, $len));
  }
  function mb_strlen(string $s): int { return (int) preg_match_all('/./us', $s); }
}

const DC_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const DC_WARRANTY_YEARS = 1;

function dc_config(): array {
  static $config = null;
  if ($config === null) {
    $file = __DIR__ . '/config.php';
    $config = is_file($file) ? (require $file) : [];
  }
  return $config;
}

function dc_db(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;
  $c = dc_config();
  if (!$c) dc_fail(503, 'not_installed');
  $pdo = dc_connect($c['db_host'] ?? 'localhost', $c['db_name'] ?? '', $c['db_user'] ?? '', $c['db_pass'] ?? '', (int) ($c['db_port'] ?? 3306));
  dc_upgrade($pdo);
  return $pdo;
}

function dc_connect(string $host, string $name, string $user, string $pass, int $port = 3306): PDO {
  $pdo = new PDO("mysql:host=$host;port=$port;dbname=$name;charset=utf8mb4", $user, $pass, [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);
  $pdo->exec("SET time_zone = '+00:00'");
  return $pdo;
}

const DC_PROVINCES = ['آذربایجان شرقی', 'آذربایجان غربی', 'اردبیل', 'اصفهان', 'البرز', 'ایلام', 'بوشهر', 'تهران', 'چهارمحال و بختیاری',
  'خراسان جنوبی', 'خراسان رضوی', 'خراسان شمالی', 'خوزستان', 'زنجان', 'سمنان', 'سیستان و بلوچستان', 'فارس', 'قزوین', 'قم', 'کردستان',
  'کرمان', 'کرمانشاه', 'کهگیلویه و بویراحمد', 'گلستان', 'گیلان', 'لرستان', 'مازندران', 'مرکزی', 'هرمزگان', 'همدان', 'یزد'];

/**
 * Brings a database created by an older version up to date, so an update only needs new files.
 * Each step checks first, so this is cheap and safe to run on every request.
 */
function dc_upgrade(PDO $pdo): void {
  // v3: prices from Holoo and simple key/value settings.
  $pdo->exec("CREATE TABLE IF NOT EXISTS dc_prices (
    barcode    VARCHAR(20) NOT NULL PRIMARY KEY,
    base_rial  BIGINT UNSIGNED NOT NULL,
    updated_at DATETIME NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
  $pdo->exec("CREATE TABLE IF NOT EXISTS dc_settings (
    name  VARCHAR(40)  NOT NULL PRIMARY KEY,
    value VARCHAR(255) NOT NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
  // v4: stock from Holoo. NULL = Holoo has not sent a stock figure for this barcode.
  if (!$pdo->query("SHOW COLUMNS FROM dc_prices LIKE 'stock'")->fetch()) {
    $pdo->exec('ALTER TABLE dc_prices ADD COLUMN stock INT UNSIGNED NULL AFTER base_rial');
  }
  $cols = $pdo->query("SHOW COLUMNS FROM dc_warranties LIKE 'owner_gender'")->fetch();
  if (!$cols) {
    $pdo->exec("ALTER TABLE dc_warranties
      ADD COLUMN owner_province VARCHAR(40) NULL AFTER owner_email,
      ADD COLUMN owner_city VARCHAR(80) NULL AFTER owner_province,
      ADD COLUMN owner_gender ENUM('male','female') NULL AFTER owner_city,
      ADD KEY dc_warranties_province (owner_province)");
  }
}

function dc_setting(string $name, ?string $default = null): ?string {
  $q = dc_db()->prepare('SELECT value FROM dc_settings WHERE name = ?');
  $q->execute([$name]);
  $v = $q->fetchColumn();
  return $v === false ? $default : (string) $v;
}

function dc_set_setting(string $name, string $value): void {
  dc_db()->prepare('INSERT INTO dc_settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)')->execute([$name, $value]);
}

/** Percentage added to Holoo's sale price for the website. */
function dc_markup(): float { return (float) dc_setting('price_markup', '60'); }

/** Stock messages under each watch, editable in the staff panel. {n} = the real number left; an empty text shows nothing. */
function dc_stock_settings(): array {
  return [
    'limit' => (int) dc_setting('stock_limit', '10'),
    'in' => dc_setting('stock_text_in', 'موجود در انبار'),
    'low' => dc_setting('stock_text_low', 'فقط {n} عدد در انبار موجود است'),
    'out' => dc_setting('stock_text_out', 'ناموجود'),
  ];
}

function dc_now(): string { return gmdate('Y-m-d H:i:s'); }

/** MySQL DATETIME (UTC) → ISO 8601 for the browser. */
function dc_iso(?string $value): ?string { return $value ? str_replace(' ', 'T', $value) . 'Z' : null; }

function dc_json($data, int $status = 200): void {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  header('X-Content-Type-Options: nosniff');
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function dc_fail(int $status, string $error): void { dc_json(['error' => $error], $status); }

function dc_ip(): string { return substr((string) ($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45); }

/** Reads the JSON body of a POST request. */
function dc_body(): array {
  static $body = null;
  if ($body === null) {
    $raw = file_get_contents('php://input', false, null, 0, 1048576);
    $body = json_decode($raw ?: '[]', true);
    if (!is_array($body)) $body = [];
  }
  return $body;
}

function dc_str(array $src, string $key, int $max): string {
  $v = isset($src[$key]) && is_scalar($src[$key]) ? trim((string) $src[$key]) : '';
  return mb_substr($v, 0, $max);
}

/** Persian and Arabic digits → 0-9. */
function dc_latin_digits(string $s): string {
  return strtr($s, [
    '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4', '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
    '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4', '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
  ]);
}

function dc_normalize_code(string $code): string {
  return preg_replace('/[^A-Z0-9]/', '', strtoupper(dc_latin_digits($code))) ?? '';
}

function dc_is_code(string $code): bool { return (bool) preg_match('/^[2-9A-HJ-NP-Z]{12}$/', $code); }

/** Iranian mobile in any common form (+98912…, 0098912…, 912…, ۰۹۱۲…) → 09xxxxxxxxx, or '' if invalid. */
function dc_normalize_mobile(string $phone): string {
  $p = preg_replace('/\D/', '', dc_latin_digits($phone)) ?? '';
  if (str_starts_with($p, '0098')) $p = substr($p, 4);
  elseif (str_starts_with($p, '98') && strlen($p) === 12) $p = substr($p, 2);
  if (strlen($p) === 10 && $p[0] === '9') $p = '0' . $p;
  return preg_match('/^09\d{9}$/', $p) ? $p : '';
}

function dc_new_code(): string {
  $code = '';
  for ($i = 0; $i < 12; $i++) $code .= DC_CODE_ALPHABET[random_int(0, 31)];
  return $code;
}

/** Allows $limit hits per $seconds for this IP and action; answers 429 beyond that. */
function dc_throttle(string $action, int $limit, int $seconds): void {
  $db = dc_db();
  $ip = dc_ip();
  $now = dc_now();
  $since = gmdate('Y-m-d H:i:s', time() - $seconds);
  $db->prepare('INSERT INTO dc_throttle (ip, action, hits, window_start) VALUES (?, ?, 1, ?)
    ON DUPLICATE KEY UPDATE hits = IF(window_start < ?, 1, hits + 1), window_start = IF(window_start < ?, VALUES(window_start), window_start)')
    ->execute([$ip, $action, $now, $since, $since]);
  $q = $db->prepare('SELECT hits FROM dc_throttle WHERE ip = ? AND action = ?');
  $q->execute([$ip, $action]);
  if ((int) $q->fetchColumn() > $limit) dc_fail(429, 'too_many_requests');
}

function dc_clear_throttle(string $action): void {
  dc_db()->prepare('DELETE FROM dc_throttle WHERE ip = ? AND action = ?')->execute([dc_ip(), $action]);
}

function dc_session_start(): void {
  if (session_status() === PHP_SESSION_ACTIVE) return;
  $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
  session_name('dc_staff');
  session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
  session_start();
}

/** The signed-in staff user id, or a 401. */
function dc_require_staff(): int {
  dc_session_start();
  $id = (int) ($_SESSION['staff_id'] ?? 0);
  if ($id < 1) dc_fail(401, 'signed_out');
  if (time() - (int) ($_SESSION['seen'] ?? 0) > 8 * 3600) { session_destroy(); dc_fail(401, 'signed_out'); }
  $_SESSION['seen'] = time();
  return $id;
}

function dc_log_event(int $warrantyId, string $type, ?int $actor): void {
  dc_db()->prepare('INSERT INTO dc_events (warranty_id, type, actor, ip, created_at) VALUES (?, ?, ?, ?, ?)')
    ->execute([$warrantyId, $type, $actor, dc_ip(), dc_now()]);
}

/**
 * Creates $qty warranty codes for one colour variant inside the caller's transaction.
 * Serials continue the variant's sequence: 2600000044-0001, 2600000044-0002, …
 */
function dc_create_batch(string $barcode, int $qty, int $actor): int {
  $db = dc_db();
  if ($qty < 1 || $qty > 5000) dc_fail(400, 'bad_quantity');
  $q = $db->prepare('SELECT * FROM dc_variants WHERE barcode = ? FOR UPDATE');
  $q->execute([$barcode]);
  $v = $q->fetch();
  if (!$v) dc_fail(404, 'unknown_variant');
  $first = (int) $v['serial_seq'];
  $db->prepare('UPDATE dc_variants SET serial_seq = serial_seq + ? WHERE barcode = ?')->execute([$qty, $barcode]);
  $now = dc_now();
  $db->prepare('INSERT INTO dc_batches (variant_barcode, qty, created_by, created_at) VALUES (?, ?, ?, ?)')->execute([$barcode, $qty, $actor, $now]);
  $batch = (int) $db->lastInsertId();
  $ins = $db->prepare('INSERT INTO dc_warranties (code, serial, model, variant_barcode, batch_id, created_at) VALUES (?, ?, ?, ?, ?, ?)');
  for ($n = 1; $n <= $qty; $n++) {
    $serial = $barcode . '-' . str_pad((string) ($first + $n), 4, '0', STR_PAD_LEFT);
    for ($try = 0; ; $try++) {
      try {
        $ins->execute([dc_new_code(), $serial, $v['model_no'], $barcode, $batch, $now]);
        break;
      } catch (PDOException $e) {
        // 1062 = duplicate key; a repeated random code is astronomically rare, so just draw again.
        if ((int) ($e->errorInfo[1] ?? 0) !== 1062 || $try >= 5) throw $e;
      }
    }
  }
  return $batch;
}
