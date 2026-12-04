
const express = require('express')
const mongoose = require('mongoose')
const Booking = require('../models/booking')
const Trip = require('../models/trip')
const protect = require('../middleware/auth')

const router = express.Router()

// CREATE A BOOKING
router.post('/', protect, async (req, res) => {
  try {
    const { tripId } = req.body

    if (!tripId || !mongoose.Types.ObjectId.isValid(tripId)) {
      return res.status(400).json({
        message: 'A valid trip ID is required'
      })
    }

    const trip = await Trip.findOne({
      _id: tripId,
      user: req.user._id
    })

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found'
      })
    }

    const existingBooking = await Booking.findOne({
      trip: trip._id,
      user: req.user._id,
      status: { $ne: 'cancelled' }
    })

    if (existingBooking) {
      return res.status(409).json({
        message: 'A booking already exists for this trip',
        booking: existingBooking
      })
    }

    const booking = await Booking.create({
      user: req.user._id,
      trip: trip._id,
      destination: trip.destination,
      amount: trip.estimatedTotal,
      status: 'pending',
      paymentStatus: 'unpaid'
    })

    res.status(201).json({
      message: 'Booking request created successfully!',
      booking
    })
  } catch (error) {
    console.error('CREATE BOOKING ERROR:', error)
    res.status(500).json({
      message: 'Unable to create booking',
      error: error.message
    })
  }
})

// GET ALL BOOKINGS FOR LOGGED-IN USER
router.get('/', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id
    })
      .populate('trip', 'destination travelDate travellers duration')
      .sort({ createdAt: -1 })

    res.status(200).json({
      message: 'Bookings fetched successfully!',
      bookings
    })
  } catch (error) {
    console.error('FETCH BOOKINGS ERROR:', error)
    res.status(500).json({
      message: 'Unable to fetch bookings'
    })
  }
})

// CANCEL A BOOKING
router.patch('/:id/cancel', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid booking ID'
      })
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    })

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found'
      })
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        message: 'Booking is already cancelled'
      })
    }

    booking.status = 'cancelled'
    await booking.save()

    res.status(200).json({
      message: 'Booking cancelled successfully!',
      booking
    })
  } catch (error) {
    console.error('CANCEL BOOKING ERROR:', error)
    res.status(500).json({
      message: 'Unable to cancel booking'
    })
  }
})

// SIMULATED PAYMENT
router.patch('/:id/pay', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid booking ID'
      })
    }

    const booking = await Booking.findOne({
      _id: req.params.id,
      user: req.user._id
    })

    if (!booking) {
      return res.status(404).json({
        message: 'Booking not found'
      })
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        message: 'Cannot pay for a cancelled booking'
      })
    }

    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({
        message: 'This booking has already been paid'
      })
    }

    booking.paymentStatus = 'paid'
    booking.status = 'confirmed'

    await booking.save()

    res.status(200).json({
      message: 'Demo payment successful!',
      booking
    })
  } catch (error) {
    console.error('PAYMENT ERROR:', error)

    res.status(500).json({
      message: 'Unable to process payment'
    })
  }
})
module.exports = router
