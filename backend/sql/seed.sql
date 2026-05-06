USE av_arena;

DELETE FROM notifications;
DELETE FROM bookings;
DELETE FROM turfs;
DELETE FROM users;

INSERT INTO users (id, name, email, role, password) VALUES
('u1', 'Arun', 'arun@mail.com', 'user', '123456'),
('u2', 'Priya', 'priya@mail.com', 'manager', '123456'),
('u3', 'Admin AV', 'admin@avarena.com', 'admin', '123456');

INSERT INTO turfs (id, name, location, price, image, description, slots) VALUES
(
  '1',
  'Sportzfy Turf',
  'Rau',
  1200,
  '/assets/sportzfy-turf.jpg',
  'Premium 7-a-side turf with floodlights and lounge.',
  JSON_ARRAY('06:00 AM', '08:00 AM', '06:00 PM', '08:00 PM')
),
(
  '2',
  'SK Turf Indore',
  'Noorani Nagar',
  1500,
  '/assets/zayaka.jpg',
  'FIFA grade turf ideal for weekend matches.',
  JSON_ARRAY('07:00 AM', '09:00 AM', '05:00 PM', '09:00 PM')
),
(
  '3',
  'Flick Turf',
  'Hukma Khedi, Indore',
  1000,
  '/assets/jack.jpg',
  'Affordable and clean turf for casual practice.',
  JSON_ARRAY('06:00 AM', '10:00 AM', '04:00 PM', '07:00 PM')
),
(
  '4',
  'BlueSky Sports Hub',
  'Hyderabad',
  1800,
  'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=1200&q=80',
  'Luxury turf with parking and changing rooms.',
  JSON_ARRAY('06:30 AM', '08:30 AM', '06:30 PM', '09:30 PM')
);

INSERT INTO bookings (id, turf_id, user_name, turf_name, booking_date, slot, status, amount, payment_method) VALUES
('b1', '1', 'Arun', 'Sportzfy Turf', '2026-04-14', '06:00 PM', 'Confirmed', 1200, 'online'),
('b2', '2', 'Ravi', 'SK Turf Indore', '2026-04-16', '09:00 AM', 'Pending', 1500, 'offline'),
('b3', '4', 'Nisha', 'BlueSky Sports Hub', '2026-04-19', '08:30 AM', 'Cancelled', 1800, 'offline');

INSERT INTO notifications (id, role, title, message, time_label) VALUES
('n1', 'user', 'Booking Confirmed', 'Your booking for Sportzfy Turf at 06:00 PM is confirmed.', '10 min ago'),
('n2', 'user', 'Reminder', 'Your slot starts in 2 hours. Arrive 15 minutes early.', '1 hour ago'),
('n3', 'manager', 'New Booking Request', 'You received a new request for SK Turf Indore.', '5 min ago'),
('n4', 'manager', 'Payment Received', 'Rs 1200 received for Sportzfy Turf booking.', '25 min ago'),
('n5', 'admin', 'New Manager Registration', 'A new turf manager profile is waiting for verification.', '15 min ago');
