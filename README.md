# AI Playground - Multi-Modal AI Application

A comprehensive multi-modal AI playground application that enables users to interact with three core AI capabilities: Conversation Analysis, Image Analysis, and Document Summarization.

## Features

### 🎤 Conversation Analysis (20 points)
- **Audio File Upload**: Support for WAV, MP3, M4A, FLAC, OGG, WebM formats (up to 50MB)
- **Speech-to-Text**: High-quality transcription using OpenAI Whisper
- **Speaker Diarization**: Custom implementation for up to 2 speakers
- **Results Display**: Three sections - Transcript (10 pts), Diarization (10 pts), and Summary

### 🖼️ Image Analysis (10 points)
- **Image Upload**: Support for JPEG, PNG, GIF, WebP, BMP formats (up to 10MB)
- **AI-Powered Description**: Detailed textual descriptions using GPT-4 Vision
- **Object Detection**: Identification of objects, people, and visual elements
- **Color Analysis**: Dominant colors and visual style analysis

### 📄 Document Summarization (20 points)
- **Multiple Input Types**: PDF, DOC, DOCX, TXT, RTF files and URLs
- **Intelligent Summarization**: Brief, medium, or detailed summaries
- **Key Points Extraction**: Automatic identification of main points
- **Topic Analysis**: Main themes and sentiment analysis

## Technology Stack

### Backend
- **Node.js** with Express.js
- **OpenAI API** (Whisper for STT, GPT-4 Vision for images, GPT-3.5 for summaries)
- **Multer** for file uploads
- **JWT** for authentication
- **PDF parsing** with pdf-parse
- **Word document parsing** with mammoth
- **Web scraping** with cheerio and axios

### Frontend
- **React 18** with functional components and hooks
- **Tailwind CSS** for clean, minimalistic styling (Linear-inspired)
- **React Router** for navigation
- **React Dropzone** for drag-and-drop file uploads
- **Axios** for API communication
- **React Toastify** for notifications
- **Lucide React** for icons

## Quick Start

### Prerequisites
- Node.js 16+ and npm
- OpenAI API key
- (Optional) Google Cloud Speech API key

### Installation

1. **Clone and install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Set up environment variables:**
   ```bash
   # Copy the example environment file
   cp server/.env.example server/.env
   
   # Edit server/.env with your API keys:
   OPENAI_API_KEY=your_openai_api_key_here
   JWT_SECRET=your_jwt_secret_key_here
   ```

3. **Start the development servers:**
   ```bash
   npm run dev
   ```

   This will start:
   - Backend server on http://localhost:5000
   - Frontend development server on http://localhost:3000

### API Endpoints

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Token verification

#### Conversation Analysis
- `POST /api/conversation/analyze` - Upload and analyze audio
- `GET /api/conversation/formats` - Get supported formats

#### Image Analysis
- `POST /api/image/analyze` - Upload and analyze image
- `GET /api/image/formats` - Get supported formats

#### Document Summarization
- `POST /api/document/analyze` - Upload and analyze document
- `POST /api/document/url` - Analyze URL content
- `GET /api/document/formats` - Get supported formats

## Usage

1. **Register/Login**: Create an account or sign in
2. **Select Skill**: Use the dropdown to choose an AI skill
3. **Upload/Input**: Drag and drop files or enter URLs
4. **Analyze**: Click the analyze button to process your input
5. **View Results**: See detailed analysis results in organized sections

## Test Resources

Use these sample files to test the application:

### Audio Files
- [Sample Audio 1](https://drive.google.com/file/d/1dh6JWkeV7LJgqoVuX67uIwXGowPJ7NAG/view?usp=share_link)
- [Sample Audio 2](https://drive.google.com/file/d/1aP0rmhRTU2cA7gpRgmaH084RJC6EtKYx/view?usp=share_link)

### Documents
- [Sample PDF 1](https://drive.google.com/file/d/1Ws6fVdDgbdDJ5T8F_omN6l_xpZGMSr-r/view?usp=share_link)
- [Sample PDF 2](https://drive.google.com/file/d/1McLQNujCwCMswYH8Sy4m2m-ifuujMWAN/view?usp=share_link)
- [Sample Document](https://drive.google.com/file/d/1PuSQKSBZC25jo8gSI6ubenH5Mn2TKiAR/view?usp=share_link)

## Project Structure

```
ai-playground/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   └── ...
│   └── package.json
├── server/                 # Node.js backend
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── middleware/        # Express middleware
│   ├── uploads/           # File uploads (auto-created)
│   └── package.json
└── package.json           # Root package.json
```

## Development

### Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run server` - Start only the backend server
- `npm run client` - Start only the frontend development server
- `npm run build` - Build the frontend for production
- `npm run install-all` - Install dependencies for all packages

### Key Features Implementation

1. **Dynamic UI Updates**: Dropdown selection automatically updates input and output areas
2. **Clean Design**: Minimalistic Linear-inspired interface with Tailwind CSS
3. **File Upload**: Drag-and-drop support with preview and validation
4. **Real-time Feedback**: Loading states, progress indicators, and error handling
5. **Responsive Design**: Works on desktop and mobile devices

## Security

- JWT-based authentication
- File type and size validation
- Input sanitization
- CORS protection
- Environment variable protection

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

---

Built with ❤️ for the AI Playground Assignment
