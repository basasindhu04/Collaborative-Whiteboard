require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const { Sequelize } = require('sequelize');
const { v4: uuidv4 } = require('uuid');

// Import configurations and models
const configurePassport = require('./config/passport');
const { User, Board } = require('./models');
const authRoutes = require('./routes/auth');
const boardRoutes = require('./routes/boards');
const setupSocket = require('./socket');

const app = express();
const server = http.createServer(app);

// Database connection
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

// Middleware
app.use(cors({
  origin: process.env.REACT_APP_API_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'development_session_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport initialization
app.use(passport.initialize());
app.use(passport.session());
configurePassport(passport);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api', boardRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Whiteboard API Server', version: '1.0.0' });
});

// Socket.io setup
setupSocket(server, sequelize);

// Initialize database and start server
const PORT = process.env.PORT || 3001;

async function initializeDatabase() {
  try {
    // Sync models (create tables if they don't exist)
    await sequelize.sync({ alter: true });
    console.log('Database synchronized successfully');

    // Start server
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Health check available at http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  }
}

initializeDatabase();

module.exports = { app, server, sequelize };
