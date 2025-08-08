const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const axios = require('axios');
const cheerio = require('cheerio');
const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Analyze document and generate summary
 */
async function analyzeDocument(documentPath, summaryLength = 'medium') {
  try {
    console.log('Starting document analysis...');
    
    // Extract text from document based on file type
    const text = await extractTextFromDocument(documentPath);
    
    if (!text || text.trim().length === 0) {
      throw new Error('No text content found in document');
    }
    
    // Generate summary using OpenAI
    const analysis = await generateSummary(text, summaryLength);
    
    return {
      summary: analysis.summary,
      keyPoints: analysis.keyPoints,
      wordCount: text.split(/\s+/).length,
      pageCount: analysis.pageCount || 1,
      topics: analysis.topics,
      sentiment: analysis.sentiment
    };
    
  } catch (error) {
    console.error('Document analysis error:', error);
    throw new Error(`Document analysis failed: ${error.message}`);
  }
}

/**
 * Extract text from different document formats
 */
async function extractTextFromDocument(documentPath) {
  const ext = path.extname(documentPath).toLowerCase();
  
  switch (ext) {
    case '.pdf':
      return await extractTextFromPDF(documentPath);
    case '.doc':
    case '.docx':
      return await extractTextFromWord(documentPath);
    case '.txt':
    case '.rtf':
      return fs.readFileSync(documentPath, 'utf8');
    default:
      throw new Error(`Unsupported document format: ${ext}`);
  }
}

/**
 * Extract text from PDF
 */
async function extractTextFromPDF(pdfPath) {
  try {
    const dataBuffer = fs.readFileSync(pdfPath);
    const data = await pdfParse(dataBuffer);
    return data.text;
  } catch (error) {
    throw new Error(`PDF extraction failed: ${error.message}`);
  }
}

/**
 * Extract text from Word documents
 */
async function extractTextFromWord(docPath) {
  try {
    const result = await mammoth.extractRawText({ path: docPath });
    return result.value;
  } catch (error) {
    throw new Error(`Word document extraction failed: ${error.message}`);
  }
}

/**
 * Summarize URL content
 */
async function summarizeUrl(url, summaryLength = 'medium') {
  try {
    console.log('Starting URL analysis...');
    
    // Fetch webpage content
    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    // Extract text content using cheerio
    const $ = cheerio.load(response.data);
    
    // Remove script and style elements
    $('script, style, nav, footer, header, aside').remove();
    
    // Extract title
    const title = $('title').text().trim() || $('h1').first().text().trim() || 'Untitled';
    
    // Extract main content
    let content = '';
    
    // Try to find main content areas
    const contentSelectors = [
      'main',
      'article',
      '.content',
      '.main-content',
      '#content',
      '.post-content',
      '.entry-content'
    ];
    
    let foundContent = false;
    for (const selector of contentSelectors) {
      const element = $(selector);
      if (element.length > 0) {
        content = element.text().trim();
        foundContent = true;
        break;
      }
    }
    
    // Fallback to body content if no specific content area found
    if (!foundContent) {
      content = $('body').text().trim();
    }
    
    // Clean up the content
    content = content.replace(/\s+/g, ' ').trim();
    
    if (!content || content.length < 100) {
      throw new Error('Insufficient content found on the webpage');
    }
    
    // Generate summary
    const analysis = await generateSummary(content, summaryLength);
    
    return {
      title,
      summary: analysis.summary,
      keyPoints: analysis.keyPoints,
      wordCount: content.split(/\s+/).length,
      topics: analysis.topics,
      sentiment: analysis.sentiment
    };
    
  } catch (error) {
    console.error('URL analysis error:', error);
    throw new Error(`URL analysis failed: ${error.message}`);
  }
}

/**
 * Generate summary using OpenAI
 */
async function generateSummary(text, summaryLength) {
  try {
    const lengthInstructions = {
      brief: 'Provide a brief summary in 2-3 sentences.',
      medium: 'Provide a comprehensive summary in 1-2 paragraphs.',
      detailed: 'Provide a detailed summary with multiple paragraphs covering all key aspects.'
    };
    
    const prompt = `Please analyze the following text and provide:
    1. A ${summaryLength} summary: ${lengthInstructions[summaryLength]}
    2. Key points (3-5 bullet points)
    3. Main topics/themes (3-5 topics)
    4. Overall sentiment (positive, negative, neutral, or mixed)
    
    Text to analyze:
    ${text.substring(0, 8000)}${text.length > 8000 ? '...' : ''}
    
    Please format your response clearly with sections for Summary, Key Points, Topics, and Sentiment.`;
    
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert document analyst. Provide clear, structured analysis of the given text."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.3
    });
    
    const analysisText = response.choices[0].message.content;
    
    // Parse the structured response
    return parseAnalysisResponse(analysisText);
    
  } catch (error) {
    console.error('Summary generation error:', error);
    throw new Error(`Summary generation failed: ${error.message}`);
  }
}

/**
 * Parse structured analysis response
 */
function parseAnalysisResponse(analysisText) {
  const sections = {
    summary: '',
    keyPoints: [],
    topics: [],
    sentiment: 'neutral'
  };
  
  const lines = analysisText.split('\n').filter(line => line.trim());
  let currentSection = 'summary';
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    if (trimmedLine.toLowerCase().includes('key points') || 
        trimmedLine.toLowerCase().includes('main points')) {
      currentSection = 'keyPoints';
      continue;
    } else if (trimmedLine.toLowerCase().includes('topics') || 
               trimmedLine.toLowerCase().includes('themes')) {
      currentSection = 'topics';
      continue;
    } else if (trimmedLine.toLowerCase().includes('sentiment')) {
      currentSection = 'sentiment';
      continue;
    }
    
    if (trimmedLine.length > 0) {
      switch (currentSection) {
        case 'summary':
          sections.summary += (sections.summary ? ' ' : '') + trimmedLine;
          break;
        case 'keyPoints':
          if (trimmedLine.match(/^[\d\.\-\*\•]/)) {
            sections.keyPoints.push(trimmedLine.replace(/^[\d\.\-\*\•\s]+/, ''));
          } else if (!trimmedLine.toLowerCase().includes('key points')) {
            sections.keyPoints.push(trimmedLine);
          }
          break;
        case 'topics':
          if (trimmedLine.match(/^[\d\.\-\*\•]/)) {
            sections.topics.push(trimmedLine.replace(/^[\d\.\-\*\•\s]+/, ''));
          } else if (!trimmedLine.toLowerCase().includes('topics')) {
            sections.topics.push(trimmedLine);
          }
          break;
        case 'sentiment':
          if (!trimmedLine.toLowerCase().includes('sentiment')) {
            sections.sentiment = trimmedLine.toLowerCase();
          }
          break;
      }
    }
  }
  
  // Clean up sentiment
  const sentimentKeywords = ['positive', 'negative', 'neutral', 'mixed'];
  const foundSentiment = sentimentKeywords.find(keyword => 
    sections.sentiment.includes(keyword)
  );
  sections.sentiment = foundSentiment || 'neutral';
  
  return sections;
}

module.exports = {
  analyzeDocument,
  summarizeUrl
};
