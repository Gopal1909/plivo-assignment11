const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');
const { analyzeImage } = require('../services/imageService');

const router = express.Router();

// Configure multer for image file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/images');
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
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|bmp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Upload and analyze image endpoint
router.post('/analyze', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    const imagePath = req.file.path;
    const analysisType = req.body.analysisType || 'detailed';
    
    console.log(`Processing image file: ${imagePath}`);

    // Analyze the image
    const analysis = await analyzeImage(imagePath, analysisType);

    // Clean up uploaded file
    fs.unlink(imagePath, (err) => {
      if (err) console.error('Error deleting file:', err);
    });

    res.json({
      success: true,
      data: {
        description: analysis.description,
        details: analysis.details,
        objects: analysis.objects,
        colors: analysis.colors,
        mood: analysis.mood,
        confidence: analysis.confidence
      }
    });

  } catch (error) {
    console.error('Image analysis error:', error);
    
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }

    res.status(500).json({ 
      error: 'Failed to analyze image',
      message: error.message 
    });
  }
});

// Get supported image formats
router.get('/formats', authenticateToken, (req, res) => {
  res.json({
    supportedFormats: ['jpeg', 'jpg', 'png', 'gif', 'webp', 'bmp'],
    maxFileSize: '10MB',
    analysisTypes: ['detailed', 'brief', 'objects', 'colors']
  });
});

module.exports = router;
