CREATE DATABASE IF NOT EXISTS xyz_clinic CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE xyz_clinic;

CREATE TABLE doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  initials VARCHAR(4) NOT NULL,
  specialty VARCHAR(100) NOT NULL DEFAULT 'Physician Consultant',
  active TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('receptionist','doctor') NOT NULL,
  doctor_id INT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

CREATE TABLE availability_windows (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  weekday TINYINT NOT NULL COMMENT '0=Sunday ... 6=Saturday',
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  INDEX (doctor_id, weekday),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

CREATE TABLE leaves (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  leave_date DATE NOT NULL,
  UNIQUE KEY uq_leave (doctor_id, leave_date),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

-- slot_key is NULL for cancelled rows, so a cancelled slot can be booked again,
-- while two active bookings for the same doctor/date/time are rejected by the database itself.
CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  patient_name VARCHAR(80) NOT NULL,
  patient_phone VARCHAR(15) NOT NULL,
  appt_date DATE NOT NULL,
  appt_time TIME NOT NULL,
  status ENUM('Pending','Confirmed','Arrived','Done','Cancelled') NOT NULL DEFAULT 'Pending',
  source ENUM('online','walkin') NOT NULL DEFAULT 'online',
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  slot_key VARCHAR(40) GENERATED ALWAYS AS (
    IF(status = 'Cancelled', NULL, CONCAT(doctor_id, '|', appt_date, '|', appt_time))
  ) STORED,
  UNIQUE KEY uq_slot (slot_key),
  INDEX (appt_date, doctor_id),
  INDEX (patient_phone),
  INDEX (ip_address, created_at),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

CREATE TABLE rates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  fee INT NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE activity_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  user_name VARCHAR(100) NOT NULL,
  action VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (created_at)
);

CREATE TABLE login_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  ip VARCHAR(45) NOT NULL,
  attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (username, ip, attempted_at)
);

-- Sample data: replace names, timings and fees with the clinic's real details.
INSERT INTO doctors (id, name, initials) VALUES
  (1, 'Dr. Abhinav Chaudhary', 'AC'),
  (2, 'Dr. Ravi Dahiya', 'RD'),
  (3, 'Dr. Kapil Chauhan', 'KC');

INSERT INTO rates (name, fee, sort_order) VALUES
  ('In-clinic consultation', 500, 1),
  ('Follow-up within 7 days', 300, 2),
  ('Basic health check-up', 1200, 3);

-- Monday to Saturday windows
INSERT INTO availability_windows (doctor_id, weekday, start_time, end_time)
SELECT 1, w, '10:00', '13:00' FROM (SELECT 1 w UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) d;
INSERT INTO availability_windows (doctor_id, weekday, start_time, end_time)
SELECT 2, w, '17:00', '20:00' FROM (SELECT 1 w UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) d;
INSERT INTO availability_windows (doctor_id, weekday, start_time, end_time)
SELECT 3, w, '11:00', '13:00' FROM (SELECT 1 w UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) d;
INSERT INTO availability_windows (doctor_id, weekday, start_time, end_time)
SELECT 3, w, '16:00', '17:30' FROM (SELECT 1 w UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) d;
