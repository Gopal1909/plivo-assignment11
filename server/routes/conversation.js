const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');
const { speechToText, performDiarization } = require('../services/speechService');

const router = express.Router();

// Configure multer for audio file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/audio');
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
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /wav|mp3|m4a|flac|ogg|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  }
});

// Upload and analyze audio endpoint
router.post('/analyze', authenticateToken, upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }

    const audioPath = req.file.path;
    console.log(`Processing audio file: ${audioPath}`);

    // Step 1: Convert speech to text
    console.log('Converting speech to text...');
    const transcription = await speechToText(audioPath);

    // Step 2: Perform custom speaker diarization
    console.log('Performing speaker diarization...');
    const diarization = await performDiarization(audioPath, transcription);

    // Clean up uploaded file
    fs.unlink(audioPath, (err) => {
      if (err) console.error('Error deleting file:', err);
    });

    res.json({
      success: true,
      data: {
        transcription: transcription.text,
        confidence: transcription.confidence,
        diarization: diarization,
        speakers: diarization.speakers,
        segments: diarization.segments
      }
    });

  } catch (error) {
    console.error('Conversation analysis error:', error);
    
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }

    res.status(500).json({ 
      error: 'Failed to analyze conversation',
      message: error.message 
    });
  }
});

// Get supported audio formats
router.get('/formats', authenticateToken, (req, res) => {
  res.json({
    supportedFormats: ['wav', 'mp3', 'm4a', 'flac', 'ogg', 'webm'],
    maxFileSize: '50MB',
    maxSpeakers: 2
  });
});

module.exports = router;
