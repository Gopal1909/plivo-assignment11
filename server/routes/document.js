const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');
const { analyzeDocument, summarizeUrl } = require('../services/documentService');

const router = express.Router();

// Configure multer for document file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/documents');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|txt|rtf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = file.mimetype.includes('pdf') || 
                     file.mimetype.includes('document') || 
                     file.mimetype.includes('text');

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only document files (PDF, DOC, DOCX, TXT, RTF) are allowed'));
    }
  }
});

// Upload and analyze document endpoint
router.post('/analyze', authenticateToken, upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No document file uploaded' });
    }

    const documentPath = req.file.path;
    const summaryLength = req.body.summaryLength || 'medium';
    
    console.log(`Processing document file: ${documentPath}`);

    // Analyze the document
    const analysis = await analyzeDocument(documentPath, summaryLength);

    // Clean up uploaded file
    fs.unlink(documentPath, (err) => {
      if (err) console.error('Error deleting file:', err);
    });

    res.json({
      success: true,
      data: {
        summary: analysis.summary,
        keyPoints: analysis.keyPoints,
        wordCount: analysis.wordCount,
        pageCount: analysis.pageCount,
        topics: analysis.topics,
        sentiment: analysis.sentiment
      }
    });

  } catch (error) {
    console.error('Document analysis error:', error);
    
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }

    res.status(500).json({ 
      error: 'Failed to analyze document',
      message: error.message 
    });
  }
});

// Analyze URL endpoint
router.post('/url', authenticateToken, async (req, res) => {
  try {
    const { url, summaryLength = 'medium' } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Validate URL format
    try {
      new URL(url);
    } catch (e) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    console.log(`Processing URL: ${url}`);

    // Analyze the URL content
    const analysis = await summarizeUrl(url, summaryLength);

    res.json({
      success: true,
      data: {
        url: url,
        title: analysis.title,
        summary: analysis.summary,
        keyPoints: analysis.keyPoints,
        wordCount: analysis.wordCount,
        topics: analysis.topics,
        sentiment: analysis.sentiment
      }
    });

  } catch (error) {
    console.error('URL analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze URL',
      message: error.message 
    });
  }
});

// Get supported document formats
router.get('/formats', authenticateToken, (req, res) => {
  res.json({
    supportedFormats: ['pdf', 'doc', 'docx', 'txt', 'rtf'],
    maxFileSize: '25MB',
    summaryLengths: ['brief', 'medium', 'detailed']
  });
});

module.exports = router;
