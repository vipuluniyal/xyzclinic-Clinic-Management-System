<?php
// Settings come from environment variables, with local-development defaults.
return [
  'db' => [
    'host' => getenv('DB_HOST') ?: '127.0.0.1',
    'name' => getenv('DB_NAME') ?: 'xyz_clinic',
    'user' => getenv('DB_USER') ?: 'root',
    'pass' => getenv('DB_PASS') ?: '',
    'charset' => 'utf8mb4',
  ],
  'timezone' => 'Asia/Kolkata',
  'slot_minutes' => 10,
  'max_days_ahead' => 14,
  'idle_seconds' => 600,
];
