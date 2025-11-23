const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Utility function to generate random short code
function generateShortCode(length = 6) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Utility function to ensure unique short code
async function getUniqueShortCode() {
  let code;
  let exists = true;
  
  while (exists) {
    code = generateShortCode(6);
    const link = await prisma.link.findUnique({
      where: { shortCode: code },
    });
    exists = !!link;
  }
  
  return code;
}

// Validate URL
function isValidUrl(urlString) {
  try {
    new URL(urlString);
    return true;
  } catch (_) {
    return false;
  }
}

// POST /api/links - Shorten a URL
exports.shortenUrl = async (req, res) => {
  try {
    const { longUrl, customCode } = req.body;

    // Validate input
    if (!longUrl) {
      return res.status(400).json({
        error: 'longUrl is required'
      });
    }

    if (!isValidUrl(longUrl)) {
      return res.status(400).json({
        error: 'Invalid URL format'
      });
    }

    let shortCode;

    if (customCode) {
      // Check if custom code already exists
      const existingLink = await prisma.link.findUnique({
        where: { shortCode: customCode },
      });

      if (existingLink) {
        return res.status(409).json({
          error: 'Custom code already exists',
          code: customCode
        });
      }

      // Validate custom code format (alphanumeric, 3-8 chars)
      if (!/^[a-zA-Z0-9]{3,8}$/.test(customCode)) {
        return res.status(400).json({
          error: 'Custom code must be 3-8 alphanumeric characters'
        });
      }

      shortCode = customCode;
    } else {
      // Generate unique random short code
      shortCode = await getUniqueShortCode();
    }

    // Create link in database
    const link = await prisma.link.create({
      data: {
        shortCode,
        longUrl,
        clicks: 0,
      },
    });

    res.status(201).json({
      shortCode: link.shortCode,
      longUrl: link.longUrl,
      shortUrl: `http://localhost:5000/${link.shortCode}`,
      clicks: link.clicks,
      createdAt: link.createdAt,
    });
  } catch (error) {
    console.error('Error in shortenUrl:', error.message);
    console.error('Full error:', error);
    res.status(500).json({
      error: 'Failed to shorten URL',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// GET /api/links - Get all links
exports.getAllLinks = async (req, res) => {
  try {
    const links = await prisma.link.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.status(200).json({
      total: links.length,
      links: links.map(link => ({
        shortCode: link.shortCode,
        longUrl: link.longUrl,
        shortUrl: `http://localhost:5000/${link.shortCode}`,
        clicks: link.clicks,
        createdAt: link.createdAt,
      }))
    });
  } catch (error) {
    console.error('Error in getAllLinks:', error);
    res.status(500).json({
      error: 'Failed to fetch links'
    });
  }
};

// GET /api/links/:code - Get single link by code
exports.getLinkByCode = async (req, res) => {
  try {
    const { code } = req.params;

    const link = await prisma.link.findUnique({
      where: { shortCode: code },
    });

    if (!link) {
      return res.status(404).json({
        error: 'Link not found'
      });
    }

    res.status(200).json({
      shortCode: link.shortCode,
      longUrl: link.longUrl,
      shortUrl: `http://localhost:5000/${link.shortCode}`,
      clicks: link.clicks,
      createdAt: link.createdAt,
    });
  } catch (error) {
    console.error('Error in getLinkByCode:', error);
    res.status(500).json({
      error: 'Failed to fetch link'
    });
  }
};

// DELETE /api/links/:code - Delete link
exports.deleteLink = async (req, res) => {
  try {
    const { code } = req.params;

    const link = await prisma.link.findUnique({
      where: { shortCode: code },
    });

    if (!link) {
      return res.status(404).json({
        error: 'Link not found'
      });
    }

    await prisma.link.delete({
      where: { shortCode: code },
    });

    res.status(200).json({
      message: 'Link deleted successfully',
      shortCode: code
    });
  } catch (error) {
    console.error('Error in deleteLink:', error);
    res.status(500).json({
      error: 'Failed to delete link'
    });
  }
};
