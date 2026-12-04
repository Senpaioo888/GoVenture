
  require('dotenv').config();

  const express = require('express');
  const mongoose = require('mongoose');
  const cors = require('cors');

  const tripRoutes = require('./routes/tripRoutes');
  const bookingRoutes = require('./routes/bookingRoutes')
  const authRoutes = require('./routes/authRoutes');
  const adminRoutes = require('./routes/adminRoutes');

  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use((req, res, next) => {
    console.log('REQUEST:', req.method, req.originalUrl);
    next();
  });
  app.use((req, res, next) => {
    console.log('REQUEST:', req.method, req.originalUrl);
    next();
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      message: 'GoVenture backend is working!'
    });
  });

  // Authentication test
  app.get('/api/auth/test', (req, res) => {
    res.json({
      message: 'Direct test route is working!'
    });
  });

  // Temporary trip route test
  app.get('/api/trips-check', (req, res) => {
    res.json({
      message: 'Trip URL is reachable!'
    });
  });

  // Mount API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/trips', tripRoutes);
  app.use('/api/bookings', bookingRoutes)
  app.use('/api/admin', adminRoutes);

  // Display loaded routes
  console.log(
    'Routes loaded:',
    authRoutes.stack.map(item => item.route?.path).filter(Boolean)
  );

  console.log(
    'Trip routes loaded:',
    tripRoutes.stack.map(item => item.route?.path).filter(Boolean)
  );
  console.log(
    'Booking routes loaded:',
    bookingRoutes.stack.map(item => item.route?.path).filter(Boolean)
  );

  // MongoDB connection
  mongoose.connect(process.env.MONGO_URI)
    .then(() => {
      console.log('MongoDB connected successfully!');
    })
    .catch((error) => {
      console.error('MongoDB connection failed:', error.message);
    });

  // Start server
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`GoVenture server running on port ${PORT}`);
    console.log('SERVER PROCESS ID:', process.pid);
  });
