const express = require('express');
const router = express.Router();
const linkController = require('../controllers/linkController');

// POST /api/links - Create a shortened URL
router.post('/', linkController.shortenUrl);

// GET /api/links - Get all links
router.get('/', linkController.getAllLinks);

// GET /api/links/:code - Get link by code
router.get('/:code', linkController.getLinkByCode);

// DELETE /api/links/:code - Delete link
router.delete('/:code', linkController.deleteLink);

module.exports = router;
