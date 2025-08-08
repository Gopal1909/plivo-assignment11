const fs = require('fs');
const path = require('path');
const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Convert speech to text using OpenAI Whisper
 */
async function speechToText(audioPath) {
  try {
    console.log('Starting speech-to-text conversion...');
    
    const audioFile = fs.createReadStream(audioPath);
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      response_format: 'verbose_json',
      timestamp_granularities: ['word']
    });

    return {
      text: transcription.text,
      confidence: 0.95, // Whisper doesn't provide confidence scores, using default
      words: transcription.words || [],
      duration: transcription.duration || 0
    };
  } catch (error) {
    console.error('Speech-to-text error:', error);
    throw new Error(`Speech-to-text conversion failed: ${error.message}`);
  }
}

/**
 * Custom speaker diarization implementation
 * This is a simplified implementation that uses audio analysis and text patterns
 */
async function performDiarization(audioPath, transcription) {
  try {
    console.log('Starting custom speaker diarization...');
    
    // Simple diarization based on pause detection and text analysis
    const segments = await analyzeSpeechSegments(transcription);
    const speakers = identifySpeakers(segments);
    
    return {
      speakers: speakers.length,
      segments: segments,
      speakerLabels: speakers
    };
  } catch (error) {
    console.error('Diarization error:', error);
    throw new Error(`Speaker diarization failed: ${error.message}`);
  }
}

/**
 * Analyze speech segments based on pauses and word timing
 */
async function analyzeSpeechSegments(transcription) {
  const words = transcription.words || [];
  const segments = [];
  
  if (words.length === 0) {
    // Fallback: split by sentences if no word timing available
    const sentences = transcription.text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    return sentences.map((sentence, index) => ({
      start: index * 3, // Approximate timing
      end: (index + 1) * 3,
      text: sentence.trim(),
      speaker: index % 2 === 0 ? 'Speaker_1' : 'Speaker_2'
    }));
  }
  
  let currentSegment = {
    start: words[0].start,
    end: words[0].end,
    text: words[0].word,
    words: [words[0]]
  };
  
  for (let i = 1; i < words.length; i++) {
    const currentWord = words[i];
    const previousWord = words[i - 1];
    
    // Detect pause (gap > 1 second indicates potential speaker change)
    const gap = currentWord.start - previousWord.end;
    
    if (gap > 1.0) {
      // End current segment
      segments.push(currentSegment);
      
      // Start new segment
      currentSegment = {
        start: currentWord.start,
        end: currentWord.end,
        text: currentWord.word,
        words: [currentWord]
      };
    } else {
      // Continue current segment
      currentSegment.end = currentWord.end;
      currentSegment.text += ' ' + currentWord.word;
      currentSegment.words.push(currentWord);
    }
  }
  
  // Add final segment
  if (currentSegment.words.length > 0) {
    segments.push(currentSegment);
  }
  
  // Assign speakers alternately (simple heuristic)
  return segments.map((segment, index) => ({
    ...segment,
    speaker: index % 2 === 0 ? 'Speaker_1' : 'Speaker_2'
  }));
}

/**
 * Identify unique speakers from segments
 */
function identifySpeakers(segments) {
  const speakers = [...new Set(segments.map(segment => segment.speaker))];
  return speakers.sort();
}

/**
 * Enhanced diarization using audio features (placeholder for future implementation)
 */
async function analyzeAudioFeatures(audioPath) {
  // This would implement actual audio analysis for speaker identification
  // For now, returning mock data
  return {
    speakerEmbeddings: [],
    energyLevels: [],
    pitchContours: []
  };
}

module.exports = {
  speechToText,
  performDiarization
};
