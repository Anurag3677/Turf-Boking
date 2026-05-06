import axios from 'axios'

const AUTH_KEY = 'turf-auth'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000, // Increased timeout for slow networks
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Network Error:', {
      message: error.message,
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status
    })
    return Promise.reject(error)
  }
)

const fallbackTurfs = [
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
]

const fallbackUsers = [
  { id: 'u1', name: 'Arun', email: 'arun@mail.com', role: 'user', password: '123456' },
  { id: 'u2', name: 'Priya', email: 'priya@mail.com', role: 'manager', password: '123456' },
  { id: 'u3', name: 'Admin AV', email: 'admin@avarena.com', role: 'admin', password: '123456' },
]

const fallbackBookings = []

const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredAuth()?.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const getAllTurfs = async () => {
  try {
    return (await apiClient.get('/turfs')).data
  } catch (err) {
    console.error('API Error (getAllTurfs): Using fallback data.', err.message)
    return fallbackTurfs
  }
}

export const getTurfById = async (id) => {
  try {
    return (await apiClient.get(`/turfs/${id}`)).data
  } catch (err) {
    console.error('API Error (getTurfById): Using fallback data.', err.message)
    return fallbackTurfs.find((turf) => turf.id === id)
  }
}

export const getMyBookings = async () => {
  try {
    return (await apiClient.get('/bookings')).data
  } catch (err) {
    console.error('API Error (getMyBookings): Using fallback data.', err.message)
    const auth = getStoredAuth()
    if (!auth?.user?.name) throw new Error('Unable to load bookings')
    return fallbackBookings.filter((booking) => booking.userName === auth.user.name)
  }
}

export const getAllBookings = async () => {
  try {
    return (await apiClient.get('/bookings')).data
  } catch (err) {
    console.error('API Error (getAllBookings): Using fallback data.', err.message)
    return fallbackBookings
  }
}

export const getAllUsers = async () => {
  try {
    return (await apiClient.get('/users')).data
  } catch (err) {
    console.error('API Error (getAllUsers): Using fallback data.', err.message)
    return fallbackUsers
  }
}

export const getManagerStats = async () => {
  try {
    return (await apiClient.get('/manager/stats')).data
  } catch (err) {
    console.error('API Error (getManagerStats): Using fallback data.', err.message)
    return {
      totalBookings: 0,
      totalTurfs: 0,
      earnings: 0,
      onlineEarnings: 0,
    }
  }
}

export const getNotificationsByRole = async (role) => {
  try {
    return (await apiClient.get(`/notifications/${role}`)).data
  } catch (err) {
    console.error('API Error (getNotificationsByRole): Using fallback data.', err.message)
    return []
  }
}

export const loginWithApi = async ({ email, role, password }) => {
  try {
    return (await apiClient.post('/auth/login', { email, role, password })).data
  } catch (err) {
    const isAuthError = err.response && err.response.status >= 400 && err.response.status < 500
    if (isAuthError) {
      throw new Error(err.response?.data?.message || 'Login failed. Please check credentials.')
    }

    console.warn('API Error (loginWithApi): Using local user fallback.', err.message)
    const localUser = fallbackUsers.find(
      (item) => item.email === email && item.role === role && item.password === password,
    )
    if (!localUser) throw new Error('Login failed. Please check credentials or start the backend server.')
    return {
      user: {
        id: localUser.id,
        name: localUser.name,
        email: localUser.email,
        role: localUser.role,
      },
      token: null,
    }
  }
}

export const createBooking = async ({ turfId, date, slot, paymentMethod }) => {
  try {
    return (
      await apiClient.post('/bookings', {
        turfId,
        date,
        slot,
        paymentMethod,
      })
    ).data
  } catch (err) {
    console.error('API Error (createBooking): Using local memory fallback.', err.message)
    const turf = fallbackTurfs.find((item) => item.id === turfId)
    if (!turf) throw new Error('Turf not found')

    const auth = getStoredAuth()
    if (!auth?.user?.name) throw new Error('User not authenticated')

    const nextBooking = {
      id: `b${Date.now()}`,
      turfId,
      userName: auth.user.name,
      turfName: turf.name,
      date,
      slot,
      status: paymentMethod === 'online' ? 'Confirmed' : 'Pending',
      amount: turf.price,
      paymentMethod: paymentMethod || 'offline',
    }
    fallbackBookings.unshift(nextBooking)
    return nextBooking
  }
}

export const createPaymentOrder = async (amount) =>
  (await apiClient.post('/payment/order', { amount })).data

export const verifyPayment = async (data) =>
  (await apiClient.post('/payment/verify', data)).data

export const createTurf = async ({ name, location, price, image, description, slots }) =>
  (
    await apiClient.post('/turfs', {
      name,
      location,
      price,
      image,
      description,
      slots,
    })
  ).data

export const updateTurf = async (id, data) =>
  (
    await apiClient.patch(`/turfs/${id}`, data)
  ).data

export const deleteTurf = async (id) =>
  (await apiClient.delete(`/turfs/${id}`)).status

export const updateBookingStatus = async (id, status) =>
  {
    try {
      return (
        await apiClient.patch(`/bookings/${id}`, {
          status,
        })
      ).data
    } catch (err) {
      console.error('API Error (updateBookingStatus): Using local memory fallback.', err.message)

      const nextStatus =
        status === 'Accepted' ? 'Confirmed' : status === 'Rejected' ? 'Cancelled' : status
      const booking = fallbackBookings.find((item) => item.id === id)
      if (!booking) throw new Error('Booking not found')
      booking.status = nextStatus
      return booking
    }
  }
