<?php
// Daniel Caesar warranty API. Every call is /api/index.php?a=<action>.
// Public: lookup, activate, contact. Staff (signed-in): everything else.
declare(strict_types=1);

define('DC_API', true);
require __DIR__ . '/lib.php';

set_exception_handler(function (Throwable $e) {
  error_log('[dc-api] ' . $e);
  dc_fail(500, 'server_error');
});

$action = (string) ($_GET['a'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// Writes must come from the site's own pages: browsers only send this header from same-origin script.
if ($method === 'POST' && ($_SERVER['HTTP_X_DC'] ?? '') !== '1') dc_fail(403, 'forbidden');

$get = ['lookup', 'prices', 'me', 'stats', 'variants', 'batches', 'codes', 'search', 'customers', 'messages', 'price_settings', 'stock_settings'];
$post = ['activate', 'contact', 'login', 'logout', 'make_batch', 'make_model', 'void', 'password', 'price_settings', 'stock_settings', 'sync_key', 'sync_prices'];
if (!in_array($action, $method === 'POST' ? $post : $get, true)) dc_fail(404, 'unknown_action');

$db = dc_db();
$in = dc_body();

switch ($action) {

  // ---- Public ------------------------------------------------------------

  case 'lookup': {
    dc_throttle('lookup', 120, 600);
    $code = dc_normalize_code((string) ($_GET['code'] ?? ''));
    if (!dc_is_code($code)) dc_json(['warranty' => null]);
    $q = $db->prepare('SELECT w.serial, w.model, v.case_band, v.dial, w.status, w.activated_at, w.expires_at, w.owner_phone
      FROM dc_warranties w LEFT JOIN dc_variants v ON v.barcode = w.variant_barcode WHERE w.code = ?');
    $q->execute([$code]);
    $r = $q->fetch();
    if (!$r) dc_json(['warranty' => null]);
    $status = $r['status'];
    if ($status === 'active' && $r['expires_at'] && $r['expires_at'] < dc_now()) $status = 'expired';
    // Only the last 4 digits of the owner's mobile are ever shown publicly.
    $phone = $r['owner_phone'] ? '••••' . substr($r['owner_phone'], -4) : null;
    dc_json(['warranty' => [
      'serial' => $r['serial'], 'model' => $r['model'], 'case_band' => $r['case_band'], 'dial' => $r['dial'],
      'status' => $status, 'activated_at' => dc_iso($r['activated_at']), 'expires_at' => dc_iso($r['expires_at']), 'phone_hint' => $phone,
    ]]);
  }

  case 'activate': {
    dc_throttle('activate', 20, 600);
    $code = dc_normalize_code(dc_str($in, 'code', 40));
    $name = dc_str($in, 'name', 120);
    $phone = dc_normalize_mobile(dc_str($in, 'phone', 30));
    $email = strtolower(dc_str($in, 'email', 254));
    $province = dc_str($in, 'province', 40);
    $city = dc_str($in, 'city', 80);
    $gender = dc_str($in, 'gender', 10);
    if (!dc_is_code($code) || mb_strlen($name) < 2 || $phone === '' || ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL))
      || !in_array($province, DC_PROVINCES, true) || mb_strlen($city) < 2 || !in_array($gender, ['male', 'female'], true)) {
      dc_json(['result' => 'invalid']);
    }
    $now = new DateTimeImmutable('now', new DateTimeZone('UTC'));
    $until = $now->modify('+' . DC_WARRANTY_YEARS . ' year');
    $u = $db->prepare("UPDATE dc_warranties SET status = 'active', owner_name = ?, owner_phone = ?, owner_email = ?,
      owner_province = ?, owner_city = ?, owner_gender = ?, activated_at = ?, expires_at = ?
      WHERE code = ? AND status = 'pending'");
    $u->execute([$name, $phone, $email ?: null, $province, $city, $gender, $now->format('Y-m-d H:i:s'), $until->format('Y-m-d H:i:s'), $code]);
    $q = $db->prepare('SELECT id, status FROM dc_warranties WHERE code = ?');
    $q->execute([$code]);
    $row = $q->fetch();
    if (!$row) dc_json(['result' => 'not_found']);
    if ($u->rowCount() === 1) {
      dc_log_event((int) $row['id'], 'activated', null);
      dc_json(['result' => 'activated']);
    }
    dc_json(['result' => $row['status']]); // 'active' (already activated) or 'void'
  }

  case 'contact': {
    dc_throttle('contact', 5, 3600);
    $name = dc_str($in, 'name', 120);
    $contact = dc_str($in, 'contact', 160);
    $message = dc_str($in, 'message', 4000);
    if ($name === '' || mb_strlen($contact) < 3 || $message === '') dc_fail(400, 'invalid');
    $db->prepare('INSERT INTO dc_messages (name, contact, topic, message, ip, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      ->execute([$name, $contact, dc_str($in, 'topic', 80), $message, dc_ip(), dc_now()]);
    dc_json(['ok' => true]);
  }

  case 'prices': {
    // Toman per barcode: Holoo sale price (rial) + markup, ÷ 10.
    $factor = (1 + dc_markup() / 100) / 10;
    // Stock is capped just above the limit, so visitors cannot read the real quantity of well-stocked watches.
    $stock = dc_stock_settings();
    $out = [];
    $left = [];
    foreach ($db->query('SELECT barcode, base_rial, stock FROM dc_prices') as $r) {
      if ((int) $r['base_rial'] > 0) $out[$r['barcode']] = (int) round((int) $r['base_rial'] * $factor);
      if ($r['stock'] !== null) $left[$r['barcode']] = min((int) $r['stock'], $stock['limit'] + 1);
    }
    $stock['left'] = (object) $left;
    header('Cache-Control: no-cache'); // a change in the staff panel shows on the next page load
    http_response_code(200);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['prices' => (object) $out, 'stock' => $stock], JSON_UNESCAPED_UNICODE);
    exit;
  }

  case 'sync_prices': {
    // Called by the sync script on the shop PC (holoo-price-sync.ps1) with the key from the staff panel.
    dc_throttle('sync', 60, 3600);
    $hash = dc_setting('sync_key_hash');
    $key = (string) ($_SERVER['HTTP_X_DC_KEY'] ?? '');
    if (!$hash || $key === '' || !hash_equals($hash, hash('sha256', $key))) dc_fail(401, 'bad_key');
    $rows = is_array($in['prices'] ?? null) ? $in['prices'] : [];
    $now = dc_now();
    $up = $db->prepare('INSERT INTO dc_prices (barcode, base_rial, stock, updated_at) VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE base_rial = VALUES(base_rial), stock = COALESCE(VALUES(stock), stock), updated_at = VALUES(updated_at)');
    $n = 0;
    $withStock = 0;
    $db->beginTransaction();
    foreach (array_slice($rows, 0, 20000) as $r) {
      $b = is_array($r) ? (string) ($r['b'] ?? '') : '';
      $p = is_array($r) && is_numeric($r['p'] ?? null) ? (int) round((float) $r['p']) : -1;
      if (!preg_match('/^\d{6,20}$/', $b) || $p < 0) continue;
      // Older sync scripts send no "q"; Holoo can also hold negative stock, which means none left.
      $q = is_numeric($r['q'] ?? null) ? (int) min(1000000, max(0, floor((float) $r['q']))) : null;
      $up->execute([$b, $p, $q, $now]);
      if ($q !== null) $withStock++;
      $n++;
    }
    $db->commit();
    dc_set_setting('last_price_sync', $now);
    if ($withStock) dc_set_setting('last_stock_sync', $now);
    dc_json(['ok' => true, 'saved' => $n, 'stock' => $withStock]);
  }

  case 'price_settings': {
    dc_require_staff();
    if ($method === 'POST') {
      $m = $in['markup'] ?? null;
      if (!is_numeric($m) || (float) $m < 0 || (float) $m > 500) dc_fail(400, 'bad_markup');
      dc_set_setting('price_markup', (string) (float) $m);
    }
    dc_json([
      'markup' => dc_markup(),
      'count' => (int) $db->query('SELECT COUNT(*) FROM dc_prices')->fetchColumn(),
      'last_sync' => dc_iso(dc_setting('last_price_sync')),
      'key_set' => dc_setting('sync_key_hash') !== null,
    ]);
  }

  case 'stock_settings': {
    dc_require_staff();
    if ($method === 'POST') {
      $l = $in['limit'] ?? null;
      if (!is_numeric($l) || (int) $l < 0 || (int) $l > 10000) dc_fail(400, 'bad_limit');
      dc_set_setting('stock_limit', (string) (int) $l);
      foreach (['in', 'low', 'out'] as $k) dc_set_setting('stock_text_' . $k, dc_str($in, $k, 120));
    }
    dc_json(dc_stock_settings() + [
      'count' => (int) $db->query('SELECT COUNT(stock) FROM dc_prices')->fetchColumn(),
      'last_sync' => dc_iso(dc_setting('last_stock_sync')),
    ]);
  }

  case 'sync_key': {
    // A new key for the sync script. Only its hash is stored; the key is shown once.
    dc_require_staff();
    $key = rtrim(strtr(base64_encode(random_bytes(24)), '+/', '-_'), '=');
    dc_set_setting('sync_key_hash', hash('sha256', $key));
    dc_json(['key' => $key]);
  }

  // ---- Staff session -----------------------------------------------------

  case 'login': {
    dc_throttle('login', 10, 900);
    $q = $db->prepare('SELECT id, password_hash FROM dc_users WHERE username = ?');
    $q->execute([dc_str($in, 'username', 60)]);
    $user = $q->fetch();
    if (!$user || !password_verify((string) ($in['password'] ?? ''), $user['password_hash'])) dc_fail(401, 'wrong_password');
    dc_clear_throttle('login');
    dc_session_start();
    session_regenerate_id(true);
    $_SESSION['staff_id'] = (int) $user['id'];
    $_SESSION['seen'] = time();
    dc_json(['ok' => true]);
  }

  case 'logout': {
    dc_session_start();
    $_SESSION = [];
    session_destroy();
    dc_json(['ok' => true]);
  }

  case 'me': {
    dc_session_start();
    $id = (int) ($_SESSION['staff_id'] ?? 0);
    if ($id < 1) dc_json(['user' => null]);
    $q = $db->prepare('SELECT username FROM dc_users WHERE id = ?');
    $q->execute([$id]);
    $name = $q->fetchColumn();
    dc_json(['user' => $name === false ? null : ['username' => $name]]);
  }

  case 'password': {
    $me = dc_require_staff();
    $q = $db->prepare('SELECT password_hash FROM dc_users WHERE id = ?');
    $q->execute([$me]);
    if (!password_verify((string) ($in['current'] ?? ''), (string) $q->fetchColumn())) dc_fail(400, 'wrong_password');
    $next = (string) ($in['next'] ?? '');
    if (strlen($next) < 8) dc_fail(400, 'weak_password');
    $db->prepare('UPDATE dc_users SET password_hash = ? WHERE id = ?')->execute([password_hash($next, PASSWORD_DEFAULT), $me]);
    dc_json(['ok' => true]);
  }

  // ---- Staff data --------------------------------------------------------

  case 'stats': {
    dc_require_staff();
    $out = ['total' => 0, 'pending' => 0, 'active' => 0, 'void' => 0];
    foreach ($db->query('SELECT status, COUNT(*) n FROM dc_warranties GROUP BY status') as $r) {
      $out[$r['status']] = (int) $r['n'];
      $out['total'] += (int) $r['n'];
    }
    dc_json($out);
  }

  case 'variants': {
    dc_require_staff();
    $rows = $db->query('SELECT barcode, model_no, factory_no, case_band, dial, qty_ordered, serial_seq FROM dc_variants ORDER BY barcode')->fetchAll();
    foreach ($rows as &$r) { $r['qty_ordered'] = (int) $r['qty_ordered']; $r['serial_seq'] = (int) $r['serial_seq']; }
    dc_json($rows);
  }

  case 'batches': {
    dc_require_staff();
    $rows = $db->query('SELECT b.id, b.variant_barcode, b.qty, b.created_at, v.model_no FROM dc_batches b
      JOIN dc_variants v ON v.barcode = b.variant_barcode ORDER BY b.id DESC LIMIT 30')->fetchAll();
    foreach ($rows as &$r) { $r['id'] = (int) $r['id']; $r['qty'] = (int) $r['qty']; $r['created_at'] = dc_iso($r['created_at']); }
    dc_json($rows);
  }

  case 'make_batch': {
    $me = dc_require_staff();
    $qty = (int) ($in['qty'] ?? 0);
    $db->beginTransaction();
    dc_create_batch(dc_str($in, 'barcode', 20), $qty, $me);
    $db->commit();
    dc_json(['created' => $qty]);
  }

  case 'make_model': {
    $me = dc_require_staff();
    $db->beginTransaction();
    $q = $db->prepare('SELECT barcode, qty_ordered - serial_seq AS missing FROM dc_variants WHERE model_no = ? AND qty_ordered > serial_seq ORDER BY barcode FOR UPDATE');
    $q->execute([dc_str($in, 'model', 20)]);
    $total = 0;
    foreach ($q->fetchAll() as $r) {
      $n = (int) $r['missing'];
      while ($n > 0) { $part = min($n, 5000); dc_create_batch($r['barcode'], $part, $me); $total += $part; $n -= $part; }
    }
    $db->commit();
    dc_json(['created' => $total]);
  }

  case 'codes': {
    // Every code of one batch or one model, for printing QR labels and CSV.
    dc_require_staff();
    $sql = 'SELECT w.id, w.serial, w.code, w.model, w.variant_barcode, w.status, v.case_band, v.dial
      FROM dc_warranties w LEFT JOIN dc_variants v ON v.barcode = w.variant_barcode WHERE ';
    if (isset($_GET['batch'])) { $q = $db->prepare($sql . 'w.batch_id = ? ORDER BY w.serial'); $q->execute([(int) $_GET['batch']]); }
    else { $q = $db->prepare($sql . 'w.model = ? ORDER BY w.serial'); $q->execute([(string) ($_GET['model'] ?? '')]); }
    $rows = $q->fetchAll();
    foreach ($rows as &$r) $r['id'] = (int) $r['id'];
    dc_json($rows);
  }

  case 'search': {
    dc_require_staff();
    $term = trim(mb_substr((string) ($_GET['term'] ?? ''), 0, 80));
    $status = (string) ($_GET['status'] ?? '');
    $where = [];
    $args = [];
    if (in_array($status, ['pending', 'active', 'void'], true)) { $where[] = 'w.status = ?'; $args[] = $status; }
    if ($term !== '') {
      $like = '%' . addcslashes(dc_latin_digits($term), '%_\\') . '%';
      $code = dc_normalize_code($term);
      $mobile = dc_normalize_mobile($term);
      $where[] = '(w.serial LIKE ? OR w.owner_name LIKE ? OR w.owner_phone LIKE ? OR w.owner_email LIKE ? OR w.owner_city LIKE ? OR w.owner_province LIKE ? OR w.code = ?' . ($mobile ? ' OR w.owner_phone = ?' : '') . ')';
      array_push($args, $like, $like, $like, $like, $like, $like, $code);
      if ($mobile) $args[] = $mobile;
    }
    $q = $db->prepare('SELECT w.id, w.serial, w.code, w.model, w.variant_barcode, w.status, w.owner_name, w.owner_phone, w.owner_email,
      w.owner_province, w.owner_city, w.owner_gender, w.activated_at, w.expires_at, v.case_band, v.dial
      FROM dc_warranties w LEFT JOIN dc_variants v ON v.barcode = w.variant_barcode'
      . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY COALESCE(w.activated_at, w.created_at) DESC, w.id DESC LIMIT 50');
    $q->execute($args);
    $rows = $q->fetchAll();
    foreach ($rows as &$r) { $r['id'] = (int) $r['id']; $r['activated_at'] = dc_iso($r['activated_at']); $r['expires_at'] = dc_iso($r['expires_at']); }
    dc_json($rows);
  }

  case 'customers': {
    // Every activated warranty with its owner, newest first, for the customer CSV.
    dc_require_staff();
    $rows = $db->query("SELECT w.id, w.serial, w.code, w.model, w.variant_barcode, w.status, w.owner_name, w.owner_phone, w.owner_email,
      w.owner_province, w.owner_city, w.owner_gender, w.activated_at, w.expires_at, v.case_band, v.dial
      FROM dc_warranties w LEFT JOIN dc_variants v ON v.barcode = w.variant_barcode
      WHERE w.activated_at IS NOT NULL ORDER BY w.activated_at DESC")->fetchAll();
    foreach ($rows as &$r) { $r['id'] = (int) $r['id']; $r['activated_at'] = dc_iso($r['activated_at']); $r['expires_at'] = dc_iso($r['expires_at']); }
    dc_json($rows);
  }

  case 'void': {
    $me = dc_require_staff();
    $id = (int) ($in['id'] ?? 0);
    $u = $db->prepare("UPDATE dc_warranties SET status = 'void' WHERE id = ? AND status <> 'void'");
    $u->execute([$id]);
    if ($u->rowCount() === 1) dc_log_event($id, 'voided', $me);
    dc_json(['ok' => true]);
  }

  case 'messages': {
    dc_require_staff();
    $rows = $db->query('SELECT id, name, contact, topic, message, created_at FROM dc_messages ORDER BY id DESC LIMIT 50')->fetchAll();
    foreach ($rows as &$r) { $r['id'] = (int) $r['id']; $r['created_at'] = dc_iso($r['created_at']); }
    dc_json($rows);
  }
}
