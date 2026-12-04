
const mongoose = require('mongoose')

const activitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    time: {
      type: String,
      default: ''
    },
    description: {
      type: String,
      default: '',
      trim: true
    }
  },
  { _id: true }
)

const itineraryDaySchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      required: true
    },
    activities: {
      type: [activitySchema],
      default: []
    }
  },
  { _id: false }
)

const tripSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    destination: {
      type: String,
      required: true,
      trim: true
    },

    travelDate: {
      type: Date,
      required: true
    },

    travellers: {
      type: Number,
      required: true,
      min: 1,
      max: 20
    },

    duration: {
      type: Number,
      required: true,
      min: 1
    },

    estimatedTotal: {
      type: Number,
      required: true
    },

    itinerary: {
      type: [itineraryDaySchema],
      default: []
    },

    status: {
      type: String,
      enum: ['planned', 'confirmed', 'cancelled'],
      default: 'planned'
    }
  },
  {
    timestamps: true
  }
)

module.exports = mongoose.model('Trip', tripSchema)
