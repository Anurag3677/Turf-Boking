import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import Razorpay from 'razorpay'
import crypto from 'crypto'
import { bookings, notifications, turfs, users } from './data/store.js'
import { dbHealth, dbQuery, useMySQL } from './db/mysql.js'

const app = express()
const port = process.env.PORT || 5000
const jwtSecret = process.env.JWT_SECRET || 'av-arena-dev-secret'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
})

console.log('Razorpay Initialized with ID:', process.env.RAZORPAY_KEY_ID ? process.env.RAZORPAY_KEY_ID.substring(0, 8) + '...' : 'MISSING')
console.log('Razorpay Secret Loaded:', process.env.RAZORPAY_KEY_SECRET ? 'YES' : 'NO')

app.use(cors({
  origin: '*', // Allow all origins for debugging network issues
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use(express.json())

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
})

const parseSlots = (slots) => {
  if (Array.isArray(slots)) return slots
  try {
    return JSON.parse(slots || '[]')
  } catch {
    return []
  }
}

const mapTurfRow = (row) => ({
  id: row.id,
  name: row.name,
  location: row.location,
  price: row.price,
  image: row.image,
  description: row.description,
  slots: parseSlots(row.slots),
})

const getMemoryTurf = (id) => turfs.find((item) => item.id === id)

const authRequired = (req, res, next) => {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
  const token = header.split(' ')[1]
  try {
    req.user = jwt.verify(token, jwtSecret)
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid token' })
  }
}

const roleRequired = (roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' })
  }
  next()
}

const mapBookingRow = (row) => ({
  id: row.id,
  turfId: row.turf_id,
  userName: row.user_name,
  turfName: row.turf_name,
  date: row.booking_date instanceof Date 
    ? row.booking_date.toISOString().split('T')[0] 
    : row.booking_date,
  slot: row.slot,
  status: row.status,
  amount: row.amount,
  paymentMethod: row.payment_method,
})


app.get('/api/health', async (_, res) => {
  const mysql = await dbHealth()
  res.json({ ok: true, service: 'av-arena-backend', mysql })
})

app.get('/api/turfs', async (_, res) => {
  if (!useMySQL) return res.json(turfs)
  try {
    const rows = await dbQuery('SELECT * FROM turfs')
    return res.json(rows.map(mapTurfRow))
  } catch {
    return res.json(turfs)
  }
})

app.post('/api/turfs', authRequired, roleRequired(['manager', 'admin']), async (req, res) => {
  const { name, location, price, image, description, slots } = req.body
  if (!name || !location || !price || !slots) {
    return res.status(400).json({ message: 'name, location, price and slots are required' })
  }

  try {
    if (useMySQL) {
      const turfId = `t${Date.now()}_${Math.floor(Math.random() * 1000)}`
      await dbQuery(
        'INSERT INTO turfs (id, name, location, price, image, description, slots) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          turfId,
          name,
          location,
          Number(price),
          image || '',
          description || '',
          JSON.stringify(slots),
        ],
      )
      const [row] = await dbQuery('SELECT * FROM turfs WHERE id = ?', [turfId])
      return res.status(201).json(mapTurfRow(row))
    }

    const newTurf = {
      id: `t${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name,
      location,
      price: Number(price),
      image: image || '',
      description: description || '',
      slots,
    }
    turfs.unshift(newTurf)
    res.status(201).json(newTurf)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Create turf error:', err)
    return res.status(500).json({ message: 'Failed to create turf' })
  }
})

app.patch('/api/turfs/:id', authRequired, roleRequired(['manager', 'admin']), async (req, res) => {
  const { name, location, price, image, description, slots } = req.body

  try {
    if (useMySQL) {
      const rows = await dbQuery('SELECT * FROM turfs WHERE id = ?', [req.params.id])
      if (!rows[0]) return res.status(404).json({ message: 'Turf not found' })
      const current = rows[0]
      const updatedSlots = Array.isArray(slots) ? JSON.stringify(slots) : current.slots
      await dbQuery(
        'UPDATE turfs SET name = ?, location = ?, price = ?, image = ?, description = ?, slots = ? WHERE id = ?',
        [
          name ?? current.name,
          location ?? current.location,
          price != null ? Number(price) : current.price,
          image ?? current.image,
          description ?? current.description,
          updatedSlots,
          req.params.id,
        ],
      )
      const [updated] = await dbQuery('SELECT * FROM turfs WHERE id = ?', [req.params.id])
      return res.json(mapTurfRow(updated))
    }

    const turf = turfs.find((item) => item.id === req.params.id)
    if (!turf) return res.status(404).json({ message: 'Turf not found' })
    turf.name = name ?? turf.name
    turf.location = location ?? turf.location
    turf.price = price != null ? Number(price) : turf.price
    turf.image = image ?? turf.image
    turf.description = description ?? turf.description
    turf.slots = slots ?? turf.slots
    res.json(turf)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Update turf error:', err)
    return res.status(500).json({ message: 'Failed to update turf' })
  }
})

app.delete('/api/turfs/:id', authRequired, roleRequired(['manager', 'admin']), async (req, res) => {
  try {
    if (useMySQL) {
      await dbQuery('DELETE FROM turfs WHERE id = ?', [req.params.id])
      return res.status(204).end()
    }

    const index = turfs.findIndex((item) => item.id === req.params.id)
    if (index === -1) return res.status(404).json({ message: 'Turf not found' })
    turfs.splice(index, 1)
    res.status(204).end()
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Delete turf error:', err)
    return res.status(500).json({ message: 'Failed to delete turf' })
  }
})

app.get('/api/turfs/:id', async (req, res) => {
  if (useMySQL) {
    try {
      const rows = await dbQuery('SELECT * FROM turfs WHERE id = ?', [req.params.id])
      if (!rows[0]) return res.status(404).json({ message: 'Turf not found' })
      const item = rows[0]
      return res.json({
        id: item.id,
        name: item.name,
        location: item.location,
        price: item.price,
        image: item.image,
        description: item.description,
        slots: parseSlots(item.slots),
      })
    } catch {
      const turf = getMemoryTurf(req.params.id)
      if (!turf) return res.status(404).json({ message: 'Turf not found' })
      return res.json(turf)
    }
  }
  const turf = turfs.find((item) => item.id === req.params.id)
  if (!turf) return res.status(404).json({ message: 'Turf not found' })
  res.json(turf)
})

app.get('/api/bookings', authRequired, async (req, res) => {
  if (useMySQL) {
    try {
      const rows =
        req.user.role === 'user'
          ? await dbQuery('SELECT * FROM bookings WHERE user_name = ? ORDER BY booking_date DESC', [
              req.user.name,
            ])
          : await dbQuery('SELECT * FROM bookings ORDER BY booking_date DESC')
      return res.json(rows.map(mapBookingRow))
    } catch {
      return res.status(500).json({ message: 'Failed to fetch bookings' })
    }
  }
  if (req.user.role === 'user') {
    const userBookings = bookings.filter((item) => item.userName === req.user.name)
    return res.json(userBookings)
  }
  res.json(bookings)
})

app.post('/api/bookings', authRequired, roleRequired(['user']), async (req, res) => {
  const { turfId, date, slot, paymentMethod } = req.body
  console.log('Booking request received:', { turfId, date, slot, paymentMethod, user: req.user.name })

  if (!turfId || !date || !slot) {
    return res.status(400).json({ message: 'turfId, date and slot are required.' })
  }

  const method = paymentMethod || 'offline'
  const initialStatus = method === 'online' ? 'Confirmed' : 'Pending'

  try {
    if (useMySQL) {
      const turfRows = await dbQuery('SELECT * FROM turfs WHERE id = ?', [turfId])
      if (!turfRows[0]) return res.status(404).json({ message: 'Turf not found' })
      const turf = turfRows[0]

      const conflictRows = await dbQuery(
        "SELECT id FROM bookings WHERE turf_id = ? AND booking_date = ? AND slot = ? AND status <> 'Cancelled'",
        [turfId, date, slot],
      )
      if (conflictRows[0]) {
        console.warn('Booking conflict:', { turfId, date, slot })
        return res.status(409).json({ message: 'Selected slot is already booked.' })
      }

      const bookingId = `b${Date.now()}_${Math.floor(Math.random() * 1000)}`
      await dbQuery(
        'INSERT INTO bookings (id, turf_id, user_name, turf_name, booking_date, slot, status, amount, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          bookingId,
          turfId,
          req.user.name,
          turf.name,
          date,
          slot,
          initialStatus,
          turf.price,
          method,
        ],
      )

      const userNotifId = `n${Date.now()}_u_${Math.floor(Math.random() * 1000)}`
      const managerNotifId = `n${Date.now()}_m_${Math.floor(Math.random() * 1000)}`

      const userMsg = initialStatus === 'Confirmed' 
        ? `Your booking for ${turf.name} at ${slot} is confirmed!`
        : `Your booking request for ${turf.name} at ${slot} has been sent.`
      
      const userTitle = initialStatus === 'Confirmed' ? 'Booking Confirmed' : 'Booking Request Submitted'

      await dbQuery(
        'INSERT INTO notifications (id, role, title, message, time_label) VALUES (?, ?, ?, ?, ?), (?, ?, ?, ?, ?)',
        [
          userNotifId,
          'user',
          userTitle,
          userMsg,
          'Just now',
          managerNotifId,
          'manager',
          initialStatus === 'Confirmed' ? 'New Confirmed Booking' : 'New Booking Request',
          `New ${initialStatus.toLowerCase()} booking received for ${turf.name}.`,
          'Just now',
        ],
      )

      console.log('Booking created successfully:', bookingId)
      return res.status(201).json({
        id: bookingId,
        turfId,
        userName: req.user.name,
        turfName: turf.name,
        date,
        slot,
        status: initialStatus,
        amount: turf.price,
        paymentMethod: method,
      })
    }

    const turf = turfs.find((item) => item.id === turfId)
    if (!turf) return res.status(404).json({ message: 'Turf not found' })
    const conflict = bookings.find(
      (item) => item.turfId === turfId && item.date === date && item.slot === slot && item.status !== 'Cancelled',
    )
    if (conflict) return res.status(409).json({ message: 'Selected slot is already booked.' })

    const nextBooking = {
      id: `b${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      turfId: turf.id,
      userName: req.user.name,
      turfName: turf.name,
      date,
      slot,
      status: initialStatus,
      amount: turf.price,
      paymentMethod: method,
    }
    bookings.unshift(nextBooking)
    notifications.unshift({
      id: `n${Date.now()}_u_${Math.floor(Math.random() * 1000)}`,
      role: 'user',
      title: initialStatus === 'Confirmed' ? 'Booking Confirmed' : 'Booking Request Submitted',
      message: initialStatus === 'Confirmed' 
        ? `Your booking for ${turf.name} at ${slot} is confirmed!`
        : `Your booking request for ${turf.name} at ${slot} has been sent.`,
      time: 'Just now',
    })
    notifications.unshift({
      id: `n${Date.now()}_m_${Math.floor(Math.random() * 1000)}`,
      role: 'manager',
      title: initialStatus === 'Confirmed' ? 'New Confirmed Booking' : 'New Booking Request',
      message: `New ${initialStatus.toLowerCase()} booking received for ${turf.name}.`,
      time: 'Just now',
    })
    res.status(201).json(nextBooking)
  } catch (err) {
    console.error('Create booking error:', err)
    return res.status(500).json({ message: 'Failed to create booking: ' + err.message })
  }
})


app.patch('/api/bookings/:id', authRequired, roleRequired(['manager', 'admin']), async (req, res) => {
  const { status, bookingId } = req.body
  const id = req.params.id && req.params.id !== ':id' ? req.params.id : bookingId
  console.log('--- Booking Status Update Request ---')
  console.log('ID:', id, 'New Status:', status, 'Manager:', req.user.name)

  if (!id) {
    console.error('Error: Booking ID missing')
    return res.status(400).json({ message: 'Booking ID is required' })
  }

  // Map Accepted/Rejected to Confirmed/Cancelled for database compatibility
  let finalStatus = status
  if (status === 'Accepted') finalStatus = 'Confirmed'
  if (status === 'Rejected') finalStatus = 'Cancelled'

  const validStatuses = ['Confirmed', 'Cancelled', 'Pending']
  if (!validStatuses.includes(finalStatus)) {
    console.error('Error: Invalid status transition:', status)
    return res.status(400).json({
      message: `Invalid status: ${status}. Use Accepted/Rejected or Confirmed/Cancelled.`,
    })
  }

  try {
    if (useMySQL) {
      console.log('Using MySQL for status update...')
      const rows = await dbQuery('SELECT * FROM bookings WHERE id = ?', [id])
      if (!rows[0]) {
        console.warn('Booking not found in DB:', id)
        return res.status(404).json({ message: `Booking not found with ID: ${id}` })
      }
      const booking = rows[0]

      await dbQuery('UPDATE bookings SET status = ? WHERE id = ?', [finalStatus, id])
      console.log('MySQL Update Success:', { id, finalStatus })

      const title = finalStatus === 'Confirmed' ? 'Booking Approved' : 'Booking Rejected'
      const dateStr = booking.booking_date instanceof Date 
        ? booking.booking_date.toISOString().split('T')[0] 
        : booking.booking_date

      const message = finalStatus === 'Confirmed'
        ? `Your booking for ${booking.turf_name} on ${dateStr} at ${booking.slot} has been approved.`
        : `Your booking for ${booking.turf_name} on ${dateStr} at ${booking.slot} has been rejected.`

      const notifId = `n${Date.now()}_${Math.floor(Math.random() * 1000)}`
      await dbQuery(
        'INSERT INTO notifications (id, role, title, message, time_label) VALUES (?, ?, ?, ?, ?)',
        [notifId, 'user', title, message, 'Just now']
      )

      return res.json({
        id: booking.id,
        turfId: booking.turf_id,
        userName: booking.user_name,
        turfName: booking.turf_name,
        date: dateStr,
        slot: booking.slot,
        status: finalStatus,
        amount: booking.amount,
        paymentMethod: booking.payment_method,
      })
    }

    console.log('Using In-Memory Store for status update...')
    const booking = bookings.find((item) => item.id === id)
    if (!booking) {
      console.warn('In-memory booking not found:', id)
      return res.status(404).json({ message: 'Booking not found' })
    }

    booking.status = finalStatus
    console.log('In-Memory Update Success:', { id, finalStatus })
    
    notifications.unshift({
      id: `n${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      role: 'user',
      title: finalStatus === 'Confirmed' ? 'Booking Approved' : 'Booking Rejected',
      message:
        finalStatus === 'Confirmed'
          ? `Your booking for ${booking.turfName} on ${booking.date} at ${booking.slot} has been approved.`
          : `Your booking for ${booking.turfName} on ${booking.date} at ${booking.slot} has been rejected.`,
      time: 'Just now',
    })

    res.json(booking)
  } catch (err) {
    console.error('CRITICAL ERROR: Update booking failed!')
    console.error(err)
    return res.status(500).json({ message: 'Failed to update booking status: ' + err.message })
  }
})

app.get('/api/users', authRequired, roleRequired(['admin']), async (_, res) => {
  if (!useMySQL) return res.json(users.map(sanitizeUser))
  try {
    const rows = await dbQuery('SELECT id, name, email, role FROM users')
    res.json(rows)
  } catch {
    res.status(500).json({ message: 'Failed to fetch users' })
  }
})

app.get('/api/notifications/:role', authRequired, async (req, res) => {
  if (req.user.role !== req.params.role && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' })
  }
  try {
    if (useMySQL) {
      const rows = await dbQuery(
        'SELECT id, role, title, message, time_label FROM notifications WHERE role = ? ORDER BY id DESC',
        [req.params.role],
      )
      const mapped = rows.map((item) => ({
        id: item.id,
        role: item.role,
        title: item.title,
        message: item.message,
        time: item.time_label,
      }))
      return res.json(mapped)
    }
    const roleItems = notifications.filter((item) => item.role === req.params.role)
    res.json(roleItems)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Fetch notifications error:', err)
    return res.status(500).json({ message: 'Failed to fetch notifications' })
  }
})

app.get('/api/manager/stats', authRequired, roleRequired(['manager', 'admin']), async (_, res) => {
  try {
    if (useMySQL) {
      const bookingCountRows = await dbQuery('SELECT COUNT(*) AS count FROM bookings')
      const turfCountRows = await dbQuery('SELECT COUNT(*) AS count FROM turfs')
      const earningRows = await dbQuery(
        "SELECT COALESCE(SUM(amount), 0) AS earnings FROM bookings WHERE status = 'Confirmed'",
      )
      const onlineEarningRows = await dbQuery(
        "SELECT COALESCE(SUM(amount), 0) AS earnings FROM bookings WHERE status = 'Confirmed' AND payment_method = 'online'",
      )
      return res.json({
        totalBookings: bookingCountRows[0].count,
        totalTurfs: turfCountRows[0].count,
        earnings: earningRows[0].earnings,
        onlineEarnings: onlineEarningRows[0].earnings,
      })
    }
    const confirmed = bookings.filter((item) => item.status === 'Confirmed')
    const onlineEarnings = confirmed
      .filter((item) => item.paymentMethod === 'online')
      .reduce((sum, item) => sum + item.amount, 0)
    res.json({
      totalBookings: bookings.length,
      totalTurfs: turfs.length,
      earnings: confirmed.reduce((sum, item) => sum + item.amount, 0),
      onlineEarnings,
    })
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Fetch stats error:', err)
    return res.status(500).json({ message: 'Failed to fetch manager stats' })
  }
})

app.post('/api/auth/login', (req, res) => {
  const { email, role, password } = req.body
  if (!email || !role || !password) {
    return res.status(400).json({ message: 'Email, role, and password are required.' })
  }

  const loginFromMemory = () => {
    const user = users.find(
      (item) => item.email === email && item.role === role && item.password === password,
    )
    if (!user) return null
    return sanitizeUser(user)
  }

  const completeLogin = (payload) => {
    if (!payload) return res.status(401).json({ message: 'Invalid credentials' })
    const token = jwt.sign(payload, jwtSecret, { expiresIn: '1d' })
    return res.json({ user: payload, token })
  }

  if (!useMySQL) return completeLogin(loginFromMemory())

  dbQuery('SELECT id, name, email, role FROM users WHERE email = ? AND role = ? AND password = ?', [
    email,
    role,
    password,
  ])
    .then((rows) => {
      const payload = rows[0] || loginFromMemory()
      completeLogin(payload)
    })
    .catch(() => {
      // If MySQL is enabled but not reachable, fallback to in-memory users.
      completeLogin(loginFromMemory())
    })
})

app.post('/api/payment/order', authRequired, async (req, res) => {
  const { amount } = req.body
  console.log('--- Payment Order Request ---')
  console.log('User:', req.user.name, 'Role:', req.user.role)
  console.log('Amount:', amount)

  if (!amount) {
    console.error('Error: Amount missing in request body')
    return res.status(400).json({ message: 'Amount is required' })
  }

  try {
    const options = {
      amount: Math.round(Number(amount) * 100), // razorpay expects amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    }
    console.log('Initializing Razorpay Order with options:', options)
    
    const order = await razorpay.orders.create(options)
    console.log('Razorpay Order Created Successfully:', order.id)
    res.json(order)
  } catch (err) {
    console.error('Razorpay Order Creation Failed!')
    console.error('Error Details:', err)
    res.status(500).json({ 
      message: 'Failed to create payment order',
      error: err.description || err.message,
      code: err.code
    })
  }
})

app.post('/api/payment/verify', authRequired, async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
  console.log('--- Payment Verification Request ---')
  console.log('Order ID:', razorpay_order_id)
  console.log('Payment ID:', razorpay_payment_id)

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    console.error('Error: Missing verification parameters')
    return res.status(400).json({ ok: false, message: 'Missing payment verification details' })
  }

  try {
    const body = razorpay_order_id + '|' + razorpay_payment_id
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex')

    console.log('Verifying payment signature...')
    if (expectedSignature === razorpay_signature) {
      console.log('SUCCESS: Payment verified successfully')
      res.json({ ok: true, message: 'Payment verified' })
    } else {
      console.error('FAILURE: Invalid signature detected!')
      console.log('Expected:', expectedSignature)
      console.log('Received:', razorpay_signature)
      res.status(400).json({ ok: false, message: 'Invalid payment signature' })
    }
  } catch (err) {
    console.error('Verification System Error:', err)
    res.status(500).json({ ok: false, message: 'Verification failed' })
  }
})

const server = app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`)
})

server.on('error', (err) => {
  console.error('Server failed to start:', err)
})

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err)
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
})
