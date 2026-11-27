
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const { syncAdminFromEnv } = require('./lib/syncAdminFromEnv');

const app = express();
const PORT = process.env.PORT || 4000;

// Trust Render reverse proxy
app.set('trust proxy', 1);

// Ensure uploads directory exists
const uploadDir = path.join(
  __dirname,
  '..',
  process.env.UPLOAD_DIR || 'uploads'
);

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Security
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin',
    },
  })
);

// CORS configuration
const allowedOrigins = (
  process.env.CORS_ORIGIN || 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

// Rate limiting
app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: {
      error: 'Too many requests',
    },
  })
);

app.use(
  '/api/contact',
  rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    message: {
      error: 'Too many contact requests',
    },
  })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));

app.use(
  express.urlencoded({
    extended: true,
    limit: '10mb',
  })
);

// Production session secret validation
if (
  process.env.NODE_ENV === 'production' &&
  !process.env.SESSION_SECRET
) {
  throw new Error('SESSION_SECRET is required in production');
}

// Session configuration
app.use(
  session({
    secret:
      process.env.SESSION_SECRET ||
      'local-development-secret-only',

    resave: false,
    saveUninitialized: false,

    cookie: {
      httpOnly: true,

      secure: process.env.NODE_ENV === 'production',

      sameSite:
        process.env.NODE_ENV === 'production'
          ? 'none'
          : 'lax',

      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  })
);

// Static file serving for uploads
app.use('/uploads', express.static(uploadDir));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/skills', require('./routes/skills'));
app.use('/api/experience', require('./routes/experience'));
app.use('/api/education', require('./routes/education'));
app.use('/api/certifications', require('./routes/certifications'));
app.use('/api/achievements', require('./routes/achievements'));
app.use('/api/resume', require('./routes/resume'));
app.use('/api/contact', require('./routes/contact'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/upload', require('./routes/upload'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[Error]', err.message);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: 'File too large',
    });
  }

  if (err.message === 'Origin not allowed by CORS') {
    return res.status(403).json({
      error: 'Origin not allowed by CORS',
    });
  }

  res.status(500).json({
    error:
      process.env.NODE_ENV === 'production'
        ? 'Internal server error'
        : err.message,
  });
});

// Start server
async function start() {
  try {
    const syncResult = await syncAdminFromEnv({
      reloadFromEnvFile: process.env.NODE_ENV !== 'production',
    });

    if (syncResult.synced) {
      console.log(
        `Admin credentials synced from environment (${syncResult.action})`
      );
    }
  } catch (err) {
    console.error(
      '[Startup Warning] Failed to sync admin credentials from env:',
      err.message
    );
  }

  app.listen(PORT, () => {
    console.log('\nServer running on port:', PORT);
    console.log('Health: /api/health');
    console.log('Mode:', process.env.NODE_ENV || 'development');
    console.log('');
  });
}

start();
