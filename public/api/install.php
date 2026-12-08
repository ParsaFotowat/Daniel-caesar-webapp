<?php
// One-time installer: connects to the MySQL database, creates the tables, loads the order's
// colour variants, creates the first staff account and writes config.php.
// It refuses to run once api/config.php exists. Delete this file after installing.
declare(strict_types=1);

define('DC_API', true);
require __DIR__ . '/lib.php';

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Frame-Options: DENY');

function h(string $s): string { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); }

function run_sql_file(PDO $pdo, string $file): void {
  $sql = preg_replace('/^\s*--.*$/m', '', (string) file_get_contents($file));
  foreach (preg_split('/;\s*(\r?\n|$)/', (string) $sql) as $stmt) {
    if (trim($stmt) !== '') $pdo->exec($stmt);
  }
}

// config.php is written only after a fully successful install, so its presence locks the installer.
// To reinstall, delete api/config.php by hand first.
function installed(): bool { return is_file(__DIR__ . '/config.php'); }

$errors = [];
$done = false;
$manualConfig = '';
$v = ['db_host' => 'localhost', 'db_port' => '3306', 'db_name' => '', 'db_user' => '', 'username' => 'admin'];

if (installed()) {
  $done = true;
  $already = true;
} elseif (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  foreach (array_keys($v) as $k) $v[$k] = trim((string) ($_POST[$k] ?? ''));
  $dbPass = (string) ($_POST['db_pass'] ?? '');
  $pass = (string) ($_POST['password'] ?? '');
  if ($v['db_name'] === '' || $v['db_user'] === '') $errors[] = 'نام پایگاه داده و نام کاربری پایگاه داده را وارد کنید.';
  if (!preg_match('/^[A-Za-z0-9_.-]{3,60}$/', $v['username'])) $errors[] = 'نام کاربری پنل باید ۳ تا ۶۰ حرف انگلیسی، عدد یا _ باشد.';
  if (strlen($pass) < 8) $errors[] = 'رمز عبور پنل باید دست‌کم ۸ کاراکتر باشد.';
  if ($pass !== (string) ($_POST['password2'] ?? '')) $errors[] = 'تکرار رمز عبور با خودش یکی نیست.';

  if (!$errors) {
    try {
      $pdo = dc_connect($v['db_host'], $v['db_name'], $v['db_user'], $dbPass, (int) $v['db_port'] ?: 3306);
    } catch (Throwable $e) {
      $errors[] = 'اتصال به پایگاه داده برقرار نشد. نام پایگاه داده، نام کاربری و رمز آن را در پنل هاست بررسی کنید. (' . h($e->getMessage()) . ')';
    }
  }
  if (!$errors) {
    try {
      run_sql_file($pdo, __DIR__ . '/sql/schema.sql');
      run_sql_file($pdo, __DIR__ . '/sql/seed.sql');
      // Running the installer again (after deleting config.php) keeps all data and resets this account's password.
      $pdo->prepare('INSERT INTO dc_users (username, password_hash, created_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)')
        ->execute([$v['username'], password_hash($pass, PASSWORD_DEFAULT), dc_now()]);
    } catch (Throwable $e) {
      $errors[] = 'ساخت جدول‌ها انجام نشد: ' . h($e->getMessage());
    }
  }
  if (!$errors) {
    $config = "<?php\n// Created by install.php. Keep this file private.\nreturn " . var_export([
      'db_host' => $v['db_host'], 'db_port' => (int) $v['db_port'] ?: 3306, 'db_name' => $v['db_name'],
      'db_user' => $v['db_user'], 'db_pass' => $dbPass,
    ], true) . ";\n";
    if (@file_put_contents(__DIR__ . '/config.php', $config) === false) $manualConfig = $config;
    else @chmod(__DIR__ . '/config.php', 0600);
    $done = true;
  }
}
?><!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>نصب سامانه گارانتی — دنیل سزار</title>
<style>
  @font-face { font-family: Vazirmatn; src: url(/fonts/Vazirmatn-Variable.woff2) format("woff2"); font-weight: 100 900; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #fff; color: #1a1a1a; font: 15px/1.9 Vazirmatn, Tahoma, sans-serif; }
  header { background: #C8102E; color: #fff; padding: 18px 20px; }
  header img { height: 34px; display: block; }
  main { max-width: 560px; margin: 0 auto; padding: 28px 16px 60px; }
  h1 { font-size: 22px; margin: 0 0 6px; }
  p.lead { color: #555; margin: 0 0 22px; }
  fieldset { border: 1px solid #eee; border-radius: 12px; padding: 16px; margin: 0 0 16px; }
  legend { padding: 0 6px; color: #C8102E; font-weight: 700; }
  label { display: block; font-size: 13px; color: #444; margin-top: 10px; }
  input { width: 100%; margin-top: 4px; padding: 10px 14px; border: 1px solid #ddd; border-radius: 10px; font: inherit; direction: ltr; text-align: left; }
  input:focus { outline: 2px solid #C8102E33; border-color: #C8102E; }
  .row { display: grid; grid-template-columns: 2fr 1fr; gap: 10px; }
  small { color: #777; display: block; margin-top: 4px; }
  button { width: 100%; margin-top: 8px; padding: 13px; border: 0; border-radius: 999px; background: #C8102E; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
  .err { background: #fdecee; color: #8f0b20; border-radius: 10px; padding: 10px 14px; margin-bottom: 14px; }
  .ok { background: #eef8f0; color: #17602c; border-radius: 10px; padding: 14px; }
  pre { direction: ltr; text-align: left; background: #f6f6f6; padding: 12px; border-radius: 10px; overflow: auto; font-size: 12px; }
  a { color: #C8102E; }
</style>
</head>
<body>
<header><img src="/brand/logo-white.png" alt="Daniel Caesar"></header>
<main>
<?php if ($done): ?>
  <h1><?= isset($already) ? 'سامانه قبلاً نصب شده است' : 'نصب با موفقیت انجام شد' ?></h1>
  <div class="ok">
    <?php if (!isset($already)): ?>
      جدول‌ها ساخته شد، ۶۱۱ رنگ از سفارش 2026-023A004 بارگذاری شد و حساب «<?= h($v['username']) ?>» برای پنل ساخته شد.
    <?php else: ?>
      برای امنیت، این صفحه دیگر کاری انجام نمی‌دهد.
    <?php endif; ?>
    <br><strong>مهم:</strong> حالا فایل <code>api/install.php</code> را از روی هاست پاک کنید.
  </div>
  <?php if ($manualConfig): ?>
    <p>هاست اجازه نوشتن فایل تنظیمات را نداد. یک فایل با نام <code>config.php</code> در پوشه <code>api</code> بسازید و این متن را در آن بگذارید:</p>
    <pre><?= h($manualConfig) ?></pre>
  <?php endif; ?>
  <p><a href="/admin">ورود به پنل کارکنان ←</a></p>
<?php else: ?>
  <h1>نصب سامانه گارانتی</h1>
  <p class="lead">اطلاعات پایگاه داده‌ای را که در پنل هاست ساخته‌اید وارد کنید. این کار فقط یک بار انجام می‌شود.</p>
  <?php foreach ($errors as $e): ?><div class="err"><?= $e ?></div><?php endforeach; ?>
  <form method="post" autocomplete="off">
    <fieldset>
      <legend>پایگاه داده MySQL</legend>
      <div class="row">
        <label>میزبان (Host)<input name="db_host" value="<?= h($v['db_host']) ?>" required></label>
        <label>پورت<input name="db_port" value="<?= h($v['db_port']) ?>" inputmode="numeric"></label>
      </div>
      <small>تقریباً همیشه همان localhost است.</small>
      <label>نام پایگاه داده<input name="db_name" value="<?= h($v['db_name']) ?>" required placeholder="مثلاً daniel_warranty"></label>
      <label>نام کاربری پایگاه داده<input name="db_user" value="<?= h($v['db_user']) ?>" required></label>
      <label>رمز پایگاه داده<input name="db_pass" type="password"></label>
    </fieldset>
    <fieldset>
      <legend>حساب پنل کارکنان</legend>
      <label>نام کاربری (انگلیسی)<input name="username" value="<?= h($v['username']) ?>" required></label>
      <label>رمز عبور (دست‌کم ۸ کاراکتر)<input name="password" type="password" required minlength="8"></label>
      <label>تکرار رمز عبور<input name="password2" type="password" required minlength="8"></label>
    </fieldset>
    <button type="submit">نصب</button>
  </form>
<?php endif; ?>
</main>
</body>
</html>
