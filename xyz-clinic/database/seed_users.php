<?php
// Creates the demo staff accounts. Run once after importing schema.sql:  php database/seed_users.php
// CHANGE THESE PASSWORDS before the site goes live.
$cfg = require __DIR__ . '/../backend/config.php';
$c = $cfg['db'];
$pdo = new PDO("mysql:host={$c['host']};dbname={$c['name']};charset={$c['charset']}", $c['user'], $c['pass'],
  [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$users = [
  ['reception', 'recep@123',  'Reception desk',        'receptionist', null],
  ['drX',   'doctor@123', 'Dr. X', 'doctor', 1],
  ['drY',      'doctor@123', 'Dr. Y',       'doctor', 2],
  ['drZ',     'doctor@123', 'Dr. Z',     'doctor', 3],
];
$st = $pdo->prepare('INSERT INTO users (username,password_hash,name,role,doctor_id) VALUES (?,?,?,?,?)
  ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), name=VALUES(name), role=VALUES(role), doctor_id=VALUES(doctor_id)');
foreach ($users as [$u, $p, $n, $r, $d]) {
  $st->execute([$u, password_hash($p, PASSWORD_DEFAULT), $n, $r, $d]);
  echo "Created/updated user: $u\n";
}
