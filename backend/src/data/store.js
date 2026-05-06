export const turfs = [
  {
    id: '1',
    name: 'Sportzfy Turf',
    location: 'Rau',
    price: 1200,
    image: '/assets/sportzfy-turf.jpg',
    description: 'Premium 7-a-side turf with floodlights and lounge.',
    slots: ['06:00 AM', '08:00 AM', '06:00 PM', '08:00 PM'],
  },
  {
    id: '2',
    name: 'SK Turf Indore',
    location: 'Noorani Nagar',
    price: 1500,
    image: '/assets/zayaka.jpg',
    description: 'FIFA grade turf ideal for weekend matches.',
    slots: ['07:00 AM', '09:00 AM', '05:00 PM', '09:00 PM'],
  },
  {
    id: '3',
    name: 'Flick Turf',
    location: 'Hukma Khedi, Indore',
    price: 1000,
    image: '/assets/jack.jpg',
    description: 'Affordable and clean turf for casual practice.',
    slots: ['06:00 AM', '10:00 AM', '04:00 PM', '07:00 PM'],
  },
  {
    id: '4',
    name: 'BlueSky Sports Hub',
    location: 'Hyderabad',
    price: 1800,
    image:
      'https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=1200&q=80',
    description: 'Luxury turf with parking and changing rooms.',
    slots: ['06:30 AM', '08:30 AM', '06:30 PM', '09:30 PM'],
  },
]

export const users = [
  { id: 'u1', name: 'Arun', email: 'arun@mail.com', role: 'user', password: '123456' },
  { id: 'u2', name: 'Priya', email: 'priya@mail.com', role: 'manager', password: '123456' },
  { id: 'u3', name: 'Admin AV', email: 'admin@avarena.com', role: 'admin', password: '123456' },
]

export const bookings = [
  {
    id: 'b1',
    turfId: '1',
    userName: 'Arun',
    turfName: 'Sportzfy Turf',
    date: '2026-04-14',
    slot: '06:00 PM',
    status: 'Confirmed',
    amount: 1200,
  },
  {
    id: 'b2',
    turfId: '2',
    userName: 'Ravi',
    turfName: 'SK Turf Indore',
    date: '2026-04-16',
    slot: '09:00 AM',
    status: 'Pending',
    amount: 1500,
  },
  {
    id: 'b3',
    turfId: '4',
    userName: 'Nisha',
    turfName: 'BlueSky Sports Hub',
    date: '2026-04-19',
    slot: '08:30 AM',
    status: 'Cancelled',
    amount: 1800,
  },
]

export const notifications = [
  {
    id: 'n1',
    role: 'user',
    title: 'Booking Confirmed',
    message: 'Your booking for Sportzfy Turf at 06:00 PM is confirmed.',
    time: '10 min ago',
  },
  {
    id: 'n2',
    role: 'user',
    title: 'Reminder',
    message: 'Your slot starts in 2 hours. Arrive 15 minutes early.',
    time: '1 hour ago',
  },
  {
    id: 'n3',
    role: 'manager',
    title: 'New Booking Request',
    message: 'You received a new request for SK Turf Indore.',
    time: '5 min ago',
  },
  {
    id: 'n4',
    role: 'manager',
    title: 'Payment Received',
    message: 'Rs 1200 received for Sportzfy Turf booking.',
    time: '25 min ago',
  },
  {
    id: 'n5',
    role: 'admin',
    title: 'New Manager Registration',
    message: 'A new turf manager profile is waiting for verification.',
    time: '15 min ago',
  },
]
