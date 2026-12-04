
const express = require('express')
const User = require('../models/user')
const Trip = require('../models/trip')
const Booking = require('../models/booking')
const protect = require('../middleware/auth')
const admin = require('../middleware/admin')

const router = express.Router()

// Protect every admin route
router.use(protect, admin)

// ADMIN DASHBOARD STATISTICS
router.get('/stats', async (req, res) => {
  try {
    const [users, trips, bookings, paidBookings] = await Promise.all([
      User.countDocuments(),
      Trip.countDocuments(),
      Booking.countDocuments(),
      Booking.find({ paymentStatus: 'paid' }).select('amount')
    ])

    const revenue = paidBookings.reduce(
      (total, booking) => total + booking.amount,
      0
    )

    res.json({
      users,
      trips,
      bookings,
      paidBookings: paidBookings.length,
      revenue
    })
  } catch (error) {
    console.error('ADMIN STATS ERROR:', error)
    res.status(500).json({ message: 'Unable to load admin statistics' })
  }
})

// VIEW ALL USERS (NEVER RETURN PASSWORDS)
router.get('/users', async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .sort({ createdAt: -1 })

    res.json(users)
  } catch (error) {
    res.status(500).json({ message: 'Unable to load users' })
  }
})

// VIEW ALL TRIPS
router.get('/trips', async (req, res) => {
  try {
    const trips = await Trip.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })

    res.json(trips)
  } catch (error) {
    res.status(500).json({ message: 'Unable to load trips' })
  }
})

// VIEW ALL BOOKINGS
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('trip')
      .sort({ createdAt: -1 })

    res.json(bookings)
  } catch (error) {
    res.status(500).json({ message: 'Unable to load bookings' })
  }
})

// CHANGE A USER'S ROLE
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body
    const allowedRoles = ['traveller', 'admin', 'partner']

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: 'Invalid role selected'
      })
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        message: 'You cannot change your own admin role'
      })
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password')

    if (!updatedUser) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    res.json({
      message: 'User role updated successfully',
      user: updatedUser
    })
  } catch (error) {
    console.error('ROLE UPDATE ERROR:', error)
    res.status(500).json({
      message: 'Unable to update user role'
    })
  }
})


module.exports = router
