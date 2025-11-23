const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Health check route
app.get('/healthz', (req, res) => {
  res.status(200).json({
    ok: true,
    version: '1.0'
  });
});

// Import routes
const linkRoutes = require('./routes/links');

// Use routes
app.use('/api/links', linkRoutes);

// Redirect route - must be after /api routes to avoid conflicts
app.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;

    // Find the link by short code
    const link = await prisma.link.findUnique({
      where: { shortCode: code },
    });

    if (!link) {
      return res.status(404).json({
        error: 'Short code not found'
      });
    }

    // Increment click count
    await prisma.link.update({
      where: { shortCode: code },
      data: { clicks: { increment: 1 } },
    });

    // Redirect to original URL
    return res.status(302).redirect(link.longUrl);
  } catch (error) {
    console.error('Error in redirect route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  console.log('Database connection closed');
  process.exit(0);
});
