<?php
declare(strict_types=1);

function cfg(?string $k = null) {
  static $c = null;
  if ($c === null) $c = require __DIR__ . '/../config.php';
  return $k === null ? $c : $c[$k];
}
date_default_timezone_set(cfg('timezone'));

function db(): PDO {
  static $p = null;
  if (!$p) {
    $c = cfg('db');
    $p = new PDO("mysql:host={$c['host']};dbname={$c['name']};charset={$c['charset']}", $c['user'], $c['pass'], [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $p->exec("SET time_zone = '+05:30'");
  }
  return $p;
}

$https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
session_name('xyz_sid');
session_start();

function out($data, int $code = 200): never {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}
function fail(string $msg, int $code = 400): never { out(['error' => $msg], $code); }

function body(): array {
  static $b = null;
  if ($b === null) {
    $raw = file_get_contents('php://input');
    $b = $raw ? json_decode($raw, true) : [];
    if (!is_array($b)) $b = [];
  }
  return $b;
}

function user(): ?array {
  if (empty($_SESSION['user'])) return null;
  if (time() - ($_SESSION['last'] ?? 0) > cfg('idle_seconds')) { $_SESSION = []; return null; }
  $_SESSION['last'] = time();
  return $_SESSION['user'];
}

// Server-side authorization: every staff route calls this first.
function need(string ...$roles): array {
  $u = user();
  if (!$u) fail('Please sign in.', 401);
  if ($roles && !in_array($u['role'], $roles, true)) fail('You are not allowed to do that.', 403);
  return $u;
}

function logAct(string $text): void {
  $u = user();
  db()->prepare('INSERT INTO activity_log (user_id, user_name, action) VALUES (?,?,?)')
    ->execute([$u['id'] ?? null, $u['name'] ?? 'Patient', mb_substr($text, 0, 255)]);
}

function toMin(string $t): int { [$h, $m] = array_map('intval', explode(':', $t)); return $h * 60 + $m; }
function fromMin(int $m): string { return sprintf('%02d:%02d', intdiv($m, 60), $m % 60); }
function validTime(string $t): bool { return (bool)preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $t); }

function validDate(string $d, bool $inRange = true): bool {
  if (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/', $d, $m) || !checkdate((int)$m[2], (int)$m[3], (int)$m[1])) return false;
  if (!$inRange) return true;
  return $d >= date('Y-m-d') && $d <= date('Y-m-d', strtotime('+' . cfg('max_days_ahead') . ' day'));
}

function normPhone(string $p): ?string {
  $d = substr(preg_replace('/\D/', '', $p), -10);
  return preg_match('/^[6-9]\d{9}$/', $d) ? $d : null;
}

function doctorExists(int $id): bool {
  $s = db()->prepare('SELECT 1 FROM doctors WHERE id=? AND active=1');
  $s->execute([$id]);
  return (bool)$s->fetch();
}

// All 10-minute slots a doctor works on a date (leave days return none; past times today are dropped).
function slotsForDay(int $doc, string $date): array {
  $pdo = db();
  $l = $pdo->prepare('SELECT 1 FROM leaves WHERE doctor_id=? AND leave_date=?');
  $l->execute([$doc, $date]);
  if ($l->fetch()) return [];
  $w = $pdo->prepare("SELECT TIME_FORMAT(start_time,'%H:%i') s, TIME_FORMAT(end_time,'%H:%i') e
                      FROM availability_windows WHERE doctor_id=? AND weekday=? ORDER BY start_time");
  $w->execute([$doc, (int)date('w', strtotime($date))]);
  $step = (int)cfg('slot_minutes');
  $out = [];
  foreach ($w->fetchAll() as $r) {
    for ($m = toMin($r['s']); $m + $step <= toMin($r['e']); $m += $step) $out[] = fromMin($m);
  }
  if ($date === date('Y-m-d')) {
    $now = (int)date('G') * 60 + (int)date('i');
    $out = array_values(array_filter($out, fn($t) => toMin($t) > $now));
  }
  return $out;
}

function freeSlots(int $doc, string $date): array {
  $b = db()->prepare("SELECT TIME_FORMAT(appt_time,'%H:%i') t FROM appointments
                      WHERE doctor_id=? AND appt_date=? AND status<>'Cancelled'");
  $b->execute([$doc, $date]);
  return array_values(array_diff(slotsForDay($doc, $date), array_column($b->fetchAll(), 't')));
}

function nextAvailable(int $doc): ?array {
  for ($i = 0; $i <= cfg('max_days_ahead'); $i++) {
    $d = date('Y-m-d', strtotime("+$i day"));
    $f = freeSlots($doc, $d);
    if ($f) return ['date' => $d, 'time' => $f[0]];
  }
  return null;
}
