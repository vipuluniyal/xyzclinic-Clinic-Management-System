<?php
declare(strict_types=1);

function doctorCard(array $d): array {
  $id = (int)$d['id'];
  $w = db()->prepare("SELECT weekday, TIME_FORMAT(start_time,'%H:%i') s, TIME_FORMAT(end_time,'%H:%i') e
                      FROM availability_windows WHERE doctor_id=? ORDER BY weekday, start_time");
  $w->execute([$id]);
  $rows = $w->fetchAll();
  $days = array_values(array_unique(array_map(fn($r) => (int)$r['weekday'], $rows)));
  $win = [];
  foreach ($rows as $r) $win[$r['s'] . '-' . $r['e']] = [$r['s'], $r['e']];
  $l = db()->prepare('SELECT leave_date FROM leaves WHERE doctor_id=? AND leave_date>=CURDATE() ORDER BY leave_date');
  $l->execute([$id]);
  return [
    'id' => $id, 'name' => $d['name'], 'initials' => $d['initials'], 'specialty' => $d['specialty'],
    'days' => $days, 'windows' => array_values($win),
    'leaves' => array_column($l->fetchAll(), 'leave_date'),
    'next' => nextAvailable($id),
  ];
}

function docParam(): int {
  $id = (int)($_GET['doctor_id'] ?? 0);
  if (!doctorExists($id)) fail('Choose a doctor.');
  return $id;
}

function bookOnline(): void {
  $pdo = db();
  $b = body();
  $doc = (int)($b['doctor_id'] ?? 0);
  $date = (string)($b['date'] ?? '');
  $time = (string)($b['time'] ?? '');
  $name = trim((string)($b['name'] ?? ''));
  $phone = normPhone((string)($b['phone'] ?? ''));

  if (!doctorExists($doc)) fail('Choose a doctor.');
  if (!validDate($date)) fail('Choose a valid date.');
  if (mb_strlen($name) < 2 || mb_strlen($name) > 80) fail('Enter the patient’s name.');
  if (!$phone) fail('Enter a valid 10-digit mobile number.');
  if (!in_array($time, freeSlots($doc, $date), true)) fail('That slot is no longer available. Please choose another.', 409);

  // Abuse limits (adjust to taste)
  $ip = substr($_SERVER['REMOTE_ADDR'] ?? '', 0, 45);
  $c = $pdo->prepare('SELECT COUNT(*) FROM appointments WHERE ip_address=? AND created_at > NOW() - INTERVAL 1 HOUR');
  $c->execute([$ip]);
  if ((int)$c->fetchColumn() >= 10) fail('Too many bookings from this device. Please call the clinic.', 429);
  $c = $pdo->prepare("SELECT COUNT(*) FROM appointments WHERE patient_phone=? AND status IN ('Pending','Confirmed') AND appt_date>=CURDATE()");
  $c->execute([$phone]);
  if ((int)$c->fetchColumn() >= 3) fail('This number already has 3 upcoming appointments. Please call the clinic.', 429);

  try {
    $pdo->prepare("INSERT INTO appointments (doctor_id, patient_name, patient_phone, appt_date, appt_time, status, source, ip_address)
                   VALUES (?,?,?,?,?, 'Pending', 'online', ?)")->execute([$doc, $name, $phone, $date, $time . ':00', $ip]);
  } catch (PDOException $e) {
    if ($e->getCode() === '23000') fail('That slot was just taken. Please choose another.', 409); // unique slot_key
    throw $e;
  }
  out(['id' => (int)$pdo->lastInsertId(), 'status' => 'Pending'], 201);
}

function login(): void {
  $pdo = db();
  $u = strtolower(trim((string)(body()['username'] ?? '')));
  $p = (string)(body()['password'] ?? '');
  $ip = substr($_SERVER['REMOTE_ADDR'] ?? '', 0, 45);

  $c = $pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE username=? AND ip=? AND attempted_at > NOW() - INTERVAL 15 MINUTE');
  $c->execute([$u, $ip]);
  if ((int)$c->fetchColumn() >= 5) fail('Too many failed attempts. Try again in 15 minutes.', 429);

  $s = $pdo->prepare('SELECT * FROM users WHERE username=? AND active=1');
  $s->execute([$u]);
  $row = $s->fetch();
  if (!$row || !password_verify($p, $row['password_hash'])) {
    $pdo->prepare('INSERT INTO login_attempts (username, ip) VALUES (?,?)')->execute([$u, $ip]);
    fail('Wrong username or password.', 401);
  }
  $pdo->prepare('DELETE FROM login_attempts WHERE username=? AND ip=?')->execute([$u, $ip]);
  session_regenerate_id(true);
  $_SESSION['user'] = [
    'id' => (int)$row['id'], 'username' => $row['username'], 'name' => $row['name'], 'role' => $row['role'],
    'doctor_id' => $row['doctor_id'] !== null ? (int)$row['doctor_id'] : null,
  ];
  $_SESSION['last'] = time();
  logAct('Signed in');
  out(['user' => $_SESSION['user']]);
}

function validWindows(array $w): ?array {
  if (count($w) < 1 || count($w) > 2) return null;
  $clean = [];
  foreach ($w as $x) {
    if (!is_array($x) || count($x) !== 2 || !validTime((string)$x[0]) || !validTime((string)$x[1])) return null;
    if (toMin($x[1]) - toMin($x[0]) < (int)cfg('slot_minutes')) return null;
    $clean[] = [$x[0], $x[1]];
  }
  if (count($clean) === 2 && toMin($clean[0][0]) < toMin($clean[1][1]) && toMin($clean[1][0]) < toMin($clean[0][1])) return null;
  return $clean;
}

function route(string $m, string $p): void {
  $pdo = db();

  // ---------- Public ----------
  if ($m === 'GET' && $p === '/doctors') {
    out(array_map('doctorCard', $pdo->query('SELECT * FROM doctors WHERE active=1 ORDER BY id')->fetchAll()));
  }
  if ($m === 'GET' && $p === '/rates') {
    out(array_map(fn($r) => ['id' => (int)$r['id'], 'name' => $r['name'], 'fee' => (int)$r['fee']],
      $pdo->query('SELECT id, name, fee FROM rates ORDER BY sort_order, id')->fetchAll()));
  }
  if ($m === 'GET' && $p === '/dates') {
    $d = docParam();
    $dates = [];
    for ($i = 0; $i <= cfg('max_days_ahead'); $i++) {
      $x = date('Y-m-d', strtotime("+$i day"));
      if (freeSlots($d, $x)) $dates[] = $x;
    }
    out($dates);
  }
  if ($m === 'GET' && $p === '/slots') {
    $d = docParam();
    $date = (string)($_GET['date'] ?? '');
    if (!validDate($date)) fail('Choose a valid date.');
    out(freeSlots($d, $date));
  }
  if ($m === 'POST' && $p === '/appointments') bookOnline();

  // ---------- Session ----------
  if ($m === 'POST' && $p === '/login') login();
  if ($m === 'POST' && $p === '/logout') { if (user()) logAct('Signed out'); $_SESSION = []; session_destroy(); out(['ok' => true]); }
  if ($m === 'GET' && $p === '/me') out(['user' => user()]);

  // ---------- Staff: appointments ----------
  if ($m === 'GET' && $p === '/staff/appointments') {
    $u = need();
    $from = (string)($_GET['from'] ?? date('Y-m-d'));
    if (!validDate($from, false)) fail('Invalid date.');
    $sql = "SELECT a.id, a.doctor_id, d.name doctor_name, a.patient_name, a.patient_phone, a.appt_date,
                   TIME_FORMAT(a.appt_time,'%H:%i') appt_time, a.status, a.source
            FROM appointments a JOIN doctors d ON d.id=a.doctor_id WHERE a.appt_date >= ?";
    $args = [$from];
    if ($u['role'] === 'doctor') { $sql .= ' AND a.doctor_id=?'; $args[] = $u['doctor_id']; }
    $s = $pdo->prepare($sql . ' ORDER BY a.appt_date, a.appt_time');
    $s->execute($args);
    out($s->fetchAll());
  }
  if ($m === 'POST' && $p === '/staff/appointments') { // walk-in, receptionist only
    need('receptionist');
    $b = body();
    $doc = (int)($b['doctor_id'] ?? 0);
    $time = (string)($b['time'] ?? '');
    $name = trim((string)($b['name'] ?? ''));
    $phone = normPhone((string)($b['phone'] ?? ''));
    if (!doctorExists($doc)) fail('Choose a doctor.');
    if (mb_strlen($name) < 2 || mb_strlen($name) > 80) fail('Enter the patient’s name.');
    if (!$phone) fail('Enter a valid 10-digit mobile number.');
    if (!in_array($time, freeSlots($doc, date('Y-m-d')), true)) fail('That slot is not free.', 409);
    try {
      $pdo->prepare("INSERT INTO appointments (doctor_id, patient_name, patient_phone, appt_date, appt_time, status, source)
                     VALUES (?,?,?,?,?, 'Arrived', 'walkin')")->execute([$doc, $name, $phone, date('Y-m-d'), $time . ':00']);
    } catch (PDOException $e) {
      if ($e->getCode() === '23000') fail('That slot was just taken.', 409);
      throw $e;
    }
    logAct("Added walk-in $name");
    out(['ok' => true], 201);
  }
  if ($m === 'PATCH' && preg_match('#^/staff/appointments/(\d+)$#', $p, $mm)) {
    $u = need();
    $status = (string)(body()['status'] ?? '');
    if (!in_array($status, ['Pending', 'Confirmed', 'Arrived', 'Done', 'Cancelled'], true)) fail('Invalid status.');
    $s = $pdo->prepare('SELECT * FROM appointments WHERE id=?');
    $s->execute([(int)$mm[1]]);
    $a = $s->fetch();
    if (!$a) fail('Appointment not found.', 404);
    if ($u['role'] === 'doctor' && (int)$a['doctor_id'] !== $u['doctor_id']) fail('You are not allowed to do that.', 403);
    try {
      $pdo->prepare('UPDATE appointments SET status=? WHERE id=?')->execute([$status, $a['id']]);
    } catch (PDOException $e) {
      if ($e->getCode() === '23000') fail('That slot is already taken by another booking.', 409);
      throw $e;
    }
    logAct("Set {$a['patient_name']} to $status");
    out(['ok' => true]);
  }

  // ---------- Staff: rates (doctors only) ----------
  if ($m === 'PUT' && $p === '/staff/rates') {
    need('doctor');
    $list = body()['rates'] ?? [];
    if (!is_array($list)) fail('Invalid data.');
    $cur = $pdo->prepare('SELECT name, fee FROM rates WHERE id=?');
    $up = $pdo->prepare('UPDATE rates SET fee=? WHERE id=?');
    foreach ($list as $r) {
      $id = (int)($r['id'] ?? 0);
      $fee = (int)($r['fee'] ?? -1);
      if ($fee < 0 || $fee > 1000000) fail('Enter a valid fee.');
      $cur->execute([$id]);
      $old = $cur->fetch();
      if ($old && (int)$old['fee'] !== $fee) {
        $up->execute([$fee, $id]);
        logAct("Changed “{$old['name']}” from ₹{$old['fee']} to ₹$fee");
      }
    }
    out(['ok' => true]);
  }

  // ---------- Staff: own availability (doctors only) ----------
  if ($m === 'GET' && $p === '/staff/availability') {
    $u = need('doctor');
    $c = doctorCard(['id' => $u['doctor_id'], 'name' => $u['name'], 'initials' => '', 'specialty' => '']);
    out(['days' => $c['days'], 'windows' => $c['windows'], 'leaves' => $c['leaves']]);
  }
  if ($m === 'PUT' && $p === '/staff/availability') {
    $u = need('doctor'); // a doctor can only change their own availability
    $b = body();
    $days = array_values(array_unique(array_map('intval', is_array($b['days'] ?? null) ? $b['days'] : [])));
    foreach ($days as $d) if ($d < 0 || $d > 6) fail('Invalid day.');
    if (!$days) fail('Choose at least one working day.');
    $win = validWindows(is_array($b['windows'] ?? null) ? $b['windows'] : []);
    if (!$win) fail('Enter valid, non-overlapping sessions of at least 10 minutes.');
    $pdo->beginTransaction();
    $pdo->prepare('DELETE FROM availability_windows WHERE doctor_id=?')->execute([$u['doctor_id']]);
    $ins = $pdo->prepare('INSERT INTO availability_windows (doctor_id, weekday, start_time, end_time) VALUES (?,?,?,?)');
    foreach ($days as $d) foreach ($win as $w) $ins->execute([$u['doctor_id'], $d, $w[0] . ':00', $w[1] . ':00']);
    $pdo->commit();
    logAct('Updated availability');
    out(['ok' => true]);
  }
  if ($m === 'POST' && $p === '/staff/leaves') {
    $u = need('doctor');
    $date = (string)(body()['date'] ?? '');
    if (!validDate($date, false) || $date < date('Y-m-d')) fail('Choose a valid date.');
    $pdo->prepare('INSERT IGNORE INTO leaves (doctor_id, leave_date) VALUES (?,?)')->execute([$u['doctor_id'], $date]);
    $c = $pdo->prepare("SELECT COUNT(*) FROM appointments WHERE doctor_id=? AND appt_date=? AND status<>'Cancelled'");
    $c->execute([$u['doctor_id'], $date]);
    logAct("Added leave on $date");
    out(['affected' => (int)$c->fetchColumn()], 201);
  }
  if ($m === 'DELETE' && preg_match('#^/staff/leaves/(\d{4}-\d{2}-\d{2})$#', $p, $mm)) {
    $u = need('doctor');
    $pdo->prepare('DELETE FROM leaves WHERE doctor_id=? AND leave_date=?')->execute([$u['doctor_id'], $mm[1]]);
    logAct("Removed leave on {$mm[1]}");
    out(['ok' => true]);
  }

  // ---------- Staff: activity log (doctors only) ----------
  if ($m === 'GET' && $p === '/staff/log') {
    need('doctor');
    out($pdo->query('SELECT id, user_name, action, created_at FROM activity_log ORDER BY id DESC LIMIT 100')->fetchAll());
  }
}
