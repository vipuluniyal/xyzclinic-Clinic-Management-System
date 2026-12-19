<?php
declare(strict_types=1);
require __DIR__ . '/../src/lib.php';
require __DIR__ . '/../src/routes.php';

header('X-Content-Type-Options: nosniff');
$method = $_SERVER['REQUEST_METHOD'];
$path = '/' . trim(preg_replace('#^/api#', '', parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)), '/');

// Every write must carry this header. Browsers will not add it on cross-site form posts,
// which blocks CSRF together with the SameSite session cookie.
if ($method !== 'GET' && ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'xyz') fail('Bad request.');

try {
  route($method, $path);
} catch (PDOException $e) {
  error_log($e->getMessage());
  fail('Server error. Please try again.', 500);
}
fail('Not found.', 404);
