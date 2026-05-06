CREATE DATABASE IF NOT EXISTS av_arena;
USE av_arena;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  role ENUM('user', 'manager', 'admin') NOT NULL,
  password VARCHAR(120) NOT NULL
);

CREATE TABLE IF NOT EXISTS turfs (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  location VARCHAR(120) NOT NULL,
  price INT NOT NULL,
  image TEXT NOT NULL,
  description TEXT,
  slots JSON NOT NULL
);

CREATE TABLE IF NOT EXISTS bookings (
  id VARCHAR(50) PRIMARY KEY,
  turf_id VARCHAR(50) NOT NULL,
  user_name VARCHAR(100) NOT NULL,
  turf_name VARCHAR(120) NOT NULL,
  booking_date DATE NOT NULL,
  slot VARCHAR(30) NOT NULL,
  status ENUM('Confirmed', 'Pending', 'Cancelled') NOT NULL,
  amount INT NOT NULL,
  payment_method ENUM('online', 'offline') DEFAULT 'offline'
);

CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(50) PRIMARY KEY,
  role ENUM('user', 'manager', 'admin') NOT NULL,
  title VARCHAR(120) NOT NULL,
  message TEXT NOT NULL,
  time_label VARCHAR(40) NOT NULL
);
