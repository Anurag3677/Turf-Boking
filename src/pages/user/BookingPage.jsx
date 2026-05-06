import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Toast from '../../components/Toast'
import Loader from '../../components/Loader'
import ErrorState from '../../components/ErrorState'
import { createBooking, createPaymentOrder, getTurfById, verifyPayment } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

function BookingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, token } = useAuth()
  const [turf, setTurf] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [slot, setSlot] = useState('')
  const [date, setDate] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('online')
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState({ message: '', type: 'success' })

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast({ message: '', type: 'success' }), 3000)
  }

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setTurf(await getTurfById(id))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // Load Razorpay script
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)
    return () => {
      document.body.removeChild(script)
    }
  }, [id])

  if (loading) return <Loader label="Loading turf..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  const handleRazorpayPayment = async () => {
    try {
      console.log('Initiating payment for amount:', turf.price)
      
      // Ensure script is loaded
      if (typeof window.Razorpay === 'undefined') {
        console.log('Razorpay script not found, reloading...')
        const script = document.createElement('script')
        script.src = 'https://checkout.razorpay.com/v1/checkout.js'
        script.async = true
        document.body.appendChild(script)
        // Wait a bit for script to load
        await new Promise(resolve => setTimeout(resolve, 1000))
        if (typeof window.Razorpay === 'undefined') {
          throw new Error('Razorpay script could not be loaded. Please check your internet connection.')
        }
      }

      const order = await createPaymentOrder(turf.price)
      console.log('Order created successfully:', order)
      
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_SjL2YdYXuUcFTv',
        amount: order.amount,
        currency: order.currency,
        name: 'AV Arena',
        description: `Booking for ${turf.name}`,
        order_id: order.id,
        handler: async (response) => {
          try {
            setSubmitting(true)
            console.log('Razorpay response received:', response)
            console.log('Verifying payment on server...')
            await verifyPayment(response)
            console.log('Payment verified. Creating booking record...')
            await createBooking({ turfId: id, date, slot, paymentMethod: 'online' })
            showToast('Payment successful! Booking confirmed.', 'success')
            setTimeout(() => navigate('/my-bookings'), 1500)
          } catch (err) {
            console.error('Payment verification/booking error:', err)
            const errorMsg = err.response?.data?.message || err.message || 'Payment verification failed.'
            showToast('Error: ' + errorMsg, 'error')
          } finally {
            setSubmitting(false)
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        modal: {
          ondismiss: function() {
            console.log('Payment modal closed by user')
            setSubmitting(false)
          }
        },
        theme: {
          color: '#10b981',
        },
      }

      console.log('Opening Razorpay Checkout...')
      if (!import.meta.env.VITE_RAZORPAY_KEY_ID) {
        throw new Error('Razorpay key missing. Please set VITE_RAZORPAY_KEY_ID in frontend .env')
      }
      if (!window.Razorpay) {
        throw new Error('Razorpay script not loaded. Please refresh the page.')
      }
      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', function (response) {
        console.error('Razorpay payment failed event:', response.error)
        showToast('Payment Failed: ' + response.error.description, 'error')
      })
      rzp.open()
    } catch (err) {
      console.error('Order creation error:', err)
      const msg = err.response?.data?.message || err.message || 'Network error: Could not connect to payment server.'
      showToast(msg, 'error')
    }
  }

  const onConfirm = async () => {
    if (!slot || !date) {
      showToast('Please select date and slot first.', 'error')
      return
    }

    // Date validation: check if selected date is in the past
    const selectedDate = new Date(date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (selectedDate < today) {
      showToast('Cannot book for a past date.', 'error')
      return
    }

    if (paymentMethod === 'online') {
      if (!token) {
        showToast('Online payment is unavailable right now. Please start the backend and sign in again.', 'error')
        return
      }
      await handleRazorpayPayment()
      return
    }

    setSubmitting(true)
    try {
      await createBooking({ turfId: id, date, slot, paymentMethod: 'offline' })
      showToast('Booking request submitted successfully.', 'success')
      setTimeout(() => navigate('/my-bookings'), 1500)
    } catch (err) {
      showToast(err?.response?.data?.message || 'Booking failed. Slot might be already taken.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-2xl backdrop-blur-md">
      {toast.message && <Toast message={toast.message} type={toast.type} />}
      
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">Book {turf.name}</h1>
        <p className="text-slate-400">{turf.location} | Rs {turf.price}</p>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-300">Select Date</label>
        <input 
          type="date" 
          className="w-full rounded-xl border border-white/20 bg-black/30 px-4 py-3 text-sm text-white focus:border-emerald-500 focus:outline-none [color-scheme:dark]" 
          value={date} 
          onChange={(e) => setDate(e.target.value)} 
        />
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-300">Select Time Slot</label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {turf.slots.map((s) => (
            <button 
              key={s} 
              onClick={() => setSlot(s)} 
              className={`rounded-xl border px-3 py-2.5 text-xs font-medium transition-all ${slot === s ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'border-white/10 text-slate-300 hover:border-white/30 hover:bg-white/5'}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-slate-300">Payment Method</label>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => setPaymentMethod('online')}
            className={`flex flex-col items-center gap-1 rounded-2xl border p-4 transition-all ${paymentMethod === 'online' ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
          >
            <span className={`text-sm font-semibold ${paymentMethod === 'online' ? 'text-emerald-400' : 'text-slate-300'}`}>Pay Now</span>
            <span className="text-[10px] text-slate-500">Secure via Razorpay</span>
          </button>
          <button 
            onClick={() => setPaymentMethod('offline')}
            className={`flex flex-col items-center gap-1 rounded-2xl border p-4 transition-all ${paymentMethod === 'offline' ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
          >
            <span className={`text-sm font-semibold ${paymentMethod === 'offline' ? 'text-emerald-400' : 'text-slate-300'}`}>Pay at Turf</span>
            <span className="text-[10px] text-slate-500">Pay after playing</span>
          </button>
        </div>
      </div>

      <div className="pt-2">
        <button
          onClick={onConfirm}
          disabled={submitting || !slot || !date}
          className="group relative w-full overflow-hidden rounded-2xl bg-emerald-500 px-6 py-4 font-bold text-white transition-all hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="relative z-10">
            {submitting ? 'Processing...' : paymentMethod === 'online' ? `Pay Rs ${turf.price} & Book` : 'Confirm Booking Request'}
          </span>
          <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
        </button>
        <p className="mt-3 text-center text-[10px] text-slate-500">By clicking confirm, you agree to our booking terms & conditions.</p>
      </div>
    </div>
  )
}

export default BookingPage
