const path = require('path');
const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const AppError = require('./utils/AppError');
const globalError = require('./middlewares/globalError');
const productRoutes = require('./features/products/products.route');
const userRoutes = require('./features/users/users.route');
const authRoutes = require('./features/auth/auth.route');
const logRoutes = require('./features/logs/logs.route');

const app = express();

// Trust first proxy (Vercel / Cloudflare) for accurate rate limiting IPs
app.set('trust proxy', 1);

// Express 5 defaults query parser to 'simple'; 'extended' enables ?price[gte]=100
app.set('query parser', 'extended');

// Security HTTP headers
app.use(helmet());

// CORS policy for frontend origins (Angular dev server + configured CLIENT_URL)
const allowedOrigins = [
  'http://localhost:4200',
  'http://127.0.0.1:4200',
  ...(process.env.CLIENT_URL ? [process.env.CLIENT_URL] : []),
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Rate limiting: max 200 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'fail',
    message: 'Too many requests from this IP, please try again after 15 minutes.',
  },
});
app.use(limiter);

// Request logger in development mode
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Body parsers & static files
app.use(express.json({ limit: '10kb' }));
// Parse URL-encoded form data into req.body; "extended: true" allows nested objects and arrays (using qs library)
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Feature routes
app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/users', userRoutes);
app.use('/logs', logRoutes);

// 404 handler for unmatched routes (Express 5 safe)
app.use((req, res, next) => {
  if (req.headers.accept && req.headers.accept.includes('text/html')) {
    return res.status(404).sendFile(path.join(__dirname, 'public', 'error.html'));
  }
  next(new AppError(`Cannot find ${req.method} ${req.originalUrl} on this server`, 404));
});

// Centralized error handling middleware (must be last)
app.use(globalError);

module.exports = app;
