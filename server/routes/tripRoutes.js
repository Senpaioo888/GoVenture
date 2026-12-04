
const express = require('express')
const mongoose = require('mongoose')
const Trip = require('../models/trip')
const protect = require('../middleware/auth')

const router = express.Router()

// CREATE A NEW TRIP
router.post('/', protect, async (req, res) => {
  try {
    const {
      destination,
      travelDate,
      travellers,
      duration,
      estimatedTotal,
      itinerary
    } = req.body

    if (
      !destination ||
      !travelDate ||
      !travellers ||
      !duration ||
      estimatedTotal === undefined
    ) {
      return res.status(400).json({
        message: 'Please provide all required trip details'
      })
    }

    if (itinerary !== undefined && !Array.isArray(itinerary)) {
      return res.status(400).json({
        message: 'Itinerary must be an array'
      })
    }

    const trip = await Trip.create({
      user: req.user._id,
      destination,
      travelDate,
      travellers,
      duration,
      estimatedTotal,
      itinerary: itinerary || []
    })

    res.status(201).json({
      message: 'Trip created successfully!',
      trip
    })

  } catch (error) {
    console.error('CREATE TRIP ERROR:', error)

    res.status(500).json({
      message: 'Unable to create trip',
      error: error.message
    })
  }
})


// GET ALL TRIPS FOR LOGGED-IN USER
router.get('/', protect, async (req, res) => {
  try {
    const trips = await Trip.find({
      user: req.user._id
    }).sort({ createdAt: -1 })

    res.status(200).json({
      message: 'Trips fetched successfully!',
      trips
    })

  } catch (error) {
    console.error('FETCH TRIPS ERROR:', error)

    res.status(500).json({
      message: 'Unable to fetch trips'
    })
  }
})


// GET ONE TRIP BY ID
router.get('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid trip ID'
      })
    }

    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id
    })

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found'
      })
    }

    res.status(200).json({
      message: 'Trip fetched successfully!',
      trip
    })

  } catch (error) {
    console.error('GET TRIP ERROR:', error)

    res.status(500).json({
      message: 'Unable to fetch trip'
    })
  }
})


// UPDATE A TRIP AND ITS ITINERARY
router.put('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid trip ID'
      })
    }

    const allowedFields = [
      'destination',
      'travelDate',
      'travellers',
      'duration',
      'estimatedTotal',
      'status',
      'itinerary'
    ]

    const updates = {}

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field]
      }
    })

    if (
      updates.itinerary !== undefined &&
      !Array.isArray(updates.itinerary)
    ) {
      return res.status(400).json({
        message: 'Itinerary must be an array'
      })
    }

    const trip = await Trip.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    )

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found or you are not allowed to update it'
      })
    }

    res.status(200).json({
      message: 'Trip updated successfully!',
      trip
    })

  } catch (error) {
    console.error('UPDATE TRIP ERROR:', error)

    res.status(500).json({
      message: 'Unable to update trip',
      error: error.message
    })
  }
})


// DELETE A TRIP
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid trip ID'
      })
    }

    const trip = await Trip.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    })

    if (!trip) {
      return res.status(404).json({
        message: 'Trip not found or you are not allowed to delete it'
      })
    }

    res.status(200).json({
      message: 'Trip deleted successfully!'
    })

  } catch (error) {
    console.error('DELETE TRIP ERROR:', error)

    res.status(500).json({
      message: 'Unable to delete trip',
      error: error.message
    })
  }
})

module.exports = router
