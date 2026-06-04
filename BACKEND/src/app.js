const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const { port } = require('./config/env');

const app = express();

// Basic middleware
app.use(helmet());
app.use(cors({ origin: '*', credentials: true })); // adjust origin in production
app.use(express.json());
app.use(morgan('dev'));

// Simple health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'ua-inventory-backend', port });
});

// API routes
const apiRoutes = require('./routes');
app.use('/api', apiRoutes);

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ message: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(err.status || 500)
    .json({ message: err.message || 'Internal server error' });
});

module.exports = app;


