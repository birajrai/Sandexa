const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bodyParser = require('body-parser');
const cors = require('cors');
const passport = require('./auth/github');
const config = require('./config');
const { shouldUseSecureCookies } = require('./utils/helpers');

// Import routes
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const formApiRoutes = require('./routes/api/form');

const app = express();

// Trust proxy - Required for applications behind reverse proxies (Render, Heroku, nginx, etc.)
// This allows Express to trust X-Forwarded-* headers and correctly identify client IPs
// Set to 1 to trust only the first proxy (recommended for most deployments)
app.set('trust proxy', 1);

// Connect to MongoDB with improved error handling
mongoose
    .connect(config.mongoURI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => {
        console.error('MongoDB connection error:', err.message);
        console.error('The application will continue running, but database features will not work.');
    });

// Handle MongoDB connection errors after initial connection
mongoose.connection.on('error', err => {
    console.error('MongoDB runtime error:', err.message);
});

mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
    console.log('MongoDB reconnected successfully');
});

// Middleware
app.use(
    cors({
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
        credentials: false,
    })
);
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Rate Limiting
const rateLimit = require('express-rate-limit');

// General limiter for most routes
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: 'Too many requests, please try again later.',
});

// Stricter limiter for form submissions and auth
const strictLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 10, // Limit each IP to 10 requests per minute
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many attempts, please slow down.',
});

// Apply rate limits
app.use('/api/', strictLimiter); // Apply strict limit to API
app.use('/auth/', strictLimiter); // Apply strict limit to Auth
app.use('/', generalLimiter); // Apply general limit to other routes

// Session configuration with MongoDB store
app.use(
    session({
        secret: config.sessionSecret,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: config.mongoURI,
            touchAfter: 24 * 3600, // lazy session update
        }),
        cookie: {
            secure: shouldUseSecureCookies(config.baseURL),
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000, // 24 hours
            sameSite: 'lax',
        },
    })
);

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// View engine setup
app.set('view engine', 'ejs');
app.set('views', './views');

// Make user available to all views
app.use((req, res, next) => {
    res.locals.user = req.user;
    next();
});

// Routes
app.use('/', indexRoutes);
app.use('/auth', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/api/form', formApiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    const health = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    };
    res.status(200).json(health);
});

// Login page route
app.get('/login', (req, res) => {
    if (req.user) {
        return res.redirect('/dashboard');
    }
    res.render('pages/login', {
        title: 'Login - Sandexa',
        user: req.user,
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);

    // Check if error view exists, otherwise send JSON
    if (res.locals && typeof res.render === 'function') {
        res.status(500).render('pages/error', {
            title: 'Error',
            error: err.message || 'An error occurred',
            user: req.user || null,
        });
    } else {
        res.status(500).json({ error: err.message || 'An error occurred' });
    }
});

// 404 handler
app.use((req, res) => {
    if (res.locals && typeof res.render === 'function') {
        res.status(404).render('pages/error', {
            title: 'Not Found',
            error: 'Page not found',
            user: req.user || null,
        });
    } else {
        res.status(404).json({ error: 'Page not found' });
    }
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`🚀 Sandexa server running on http://localhost:${PORT}`);
    console.log('='.repeat(50));
    console.log('Configuration:');
    console.log(`  - Base URL: ${config.baseURL}`);
    console.log(`  - MongoDB: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Configured'}`);
    console.log(`  - Email: ${config.mail.auth.user}`);
    console.log(`  - GitHub OAuth: ${config.github.clientID ? 'Configured' : 'Not configured'}`);
    console.log(`  - Turnstile: ${config.turnstile.siteKey ? 'Enabled' : 'Disabled'}`);
    console.log('='.repeat(50));
    console.log('Ready to accept connections!');
    console.log('='.repeat(50));
});
