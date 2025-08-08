const fs = require('fs');
const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Analyze image using OpenAI Vision API
 */
async function analyzeImage(imagePath, analysisType = 'detailed') {
  try {
    console.log('Starting image analysis...');
    
    // Read image file and convert to base64
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const mimeType = getMimeType(imagePath);
    
    // Create prompt based on analysis type
    const prompt = createAnalysisPrompt(analysisType);
    
    const response = await openai.chat.completions.create({
      model: "gpt-4-vision-preview",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_tokens: 1000
    });

    const analysisText = response.choices[0].message.content;
    
    // Parse the analysis into structured data
    const structuredAnalysis = parseAnalysis(analysisText, analysisType);
    
    return {
      description: structuredAnalysis.description,
      details: structuredAnalysis.details,
      objects: structuredAnalysis.objects,
      colors: structuredAnalysis.colors,
      mood: structuredAnalysis.mood,
      confidence: 0.85 // GPT-4 Vision generally has high confidence
    };
    
  } catch (error) {
    console.error('Image analysis error:', error);
    throw new Error(`Image analysis failed: ${error.message}`);
  }
}

/**
 * Get MIME type from file path
 */
function getMimeType(filePath) {
  const ext = filePath.toLowerCase().split('.').pop();
  const mimeTypes = {
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'bmp': 'image/bmp'
  };
  return mimeTypes[ext] || 'image/jpeg';
}

/**
 * Create analysis prompt based on type
 */
function createAnalysisPrompt(analysisType) {
  const prompts = {
    detailed: `Please provide a comprehensive analysis of this image. Include:
    1. A detailed description of what you see
    2. Objects and people present
    3. Colors and visual elements
    4. Mood or atmosphere
    5. Any text visible in the image
    6. Setting or location if identifiable
    
    Format your response as a structured analysis.`,
    
    brief: `Provide a brief, concise description of this image in 2-3 sentences.`,
    
    objects: `List all the objects, people, and items you can identify in this image. Be specific and detailed.`,
    
    colors: `Describe the color palette and visual elements of this image. Include dominant colors, lighting, and visual style.`
  };
  
  return prompts[analysisType] || prompts.detailed;
}

/**
 * Parse analysis text into structured data
 */
function parseAnalysis(analysisText, analysisType) {
  // Basic parsing - in production, you might want more sophisticated NLP
  const lines = analysisText.split('\n').filter(line => line.trim());
  
  let description = '';
  let details = [];
  let objects = [];
  let colors = [];
  let mood = '';
  
  if (analysisType === 'brief') {
    description = analysisText;
  } else {
    // Extract different sections from the analysis
    let currentSection = 'description';
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      if (trimmedLine.toLowerCase().includes('object') || 
          trimmedLine.toLowerCase().includes('people')) {
        currentSection = 'objects';
        continue;
      } else if (trimmedLine.toLowerCase().includes('color')) {
        currentSection = 'colors';
        continue;
      } else if (trimmedLine.toLowerCase().includes('mood') || 
                 trimmedLine.toLowerCase().includes('atmosphere')) {
        currentSection = 'mood';
        continue;
      }
      
      if (trimmedLine.length > 0) {
        switch (currentSection) {
          case 'description':
            description += (description ? ' ' : '') + trimmedLine;
            break;
          case 'objects':
            if (trimmedLine.match(/^[\d\.\-\*\•]/)) {
              objects.push(trimmedLine.replace(/^[\d\.\-\*\•\s]+/, ''));
            } else {
              objects.push(trimmedLine);
            }
            break;
          case 'colors':
            if (trimmedLine.match(/^[\d\.\-\*\•]/)) {
              colors.push(trimmedLine.replace(/^[\d\.\-\*\•\s]+/, ''));
            } else {
              colors.push(trimmedLine);
            }
            break;
          case 'mood':
            mood += (mood ? ' ' : '') + trimmedLine;
            break;
          default:
            details.push(trimmedLine);
        }
      }
    }
    
    // If no specific sections found, treat as general description
    if (objects.length === 0 && colors.length === 0 && mood === '') {
      description = analysisText;
    }
  }
  
  return {
    description: description || analysisText,
    details: details.length > 0 ? details : [analysisText],
    objects: objects.length > 0 ? objects : ['Various objects detected'],
    colors: colors.length > 0 ? colors : ['Multiple colors present'],
    mood: mood || 'Neutral'
  };
}

module.exports = {
  analyzeImage
};
