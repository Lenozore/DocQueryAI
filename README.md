# DocChat AI - Document Question Answering System

A full-stack MVP prototype for a document question-answering system using React for the frontend and Node.js (Express) for the backend. The system integrates with Hugging Face's RAG-based models to provide intelligent answers about uploaded documents.

## Features

### Frontend (React)
- **Interactive File Upload**: Drag-and-drop interface with visual feedback
- **File Management**: Dropdown showing last 10 uploaded files
- **Chat Interface**: Real-time conversation with AI about documents
- **Loading Indicators**: Visual feedback during uploads and AI processing
- **References System**: Shows source snippets from documents or indicates model's general knowledge
- **Responsive Design**: Modern UI built with Tailwind CSS

### Backend (Node.js/Express)
- **File Processing**: Supports PDF, DOCX, and image files
- **OCR Integration**: Uses Tesseract.js for image text extraction
- **Local Storage**: Maintains last 10 uploaded files automatically
- **Hugging Face Integration**: RAG-based question answering
- **Error Handling**: Comprehensive error management for uploads and API calls

### Supported File Types
- **PDF**: Text extraction using pdf-parse
- **DOCX**: Content extraction using mammoth
- **Images**: OCR processing with Tesseract.js (PNG, JPG, JPEG, GIF, WebP)

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Hugging Face API key

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd docchat-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Hugging Face API key:
   ```env
   HUGGING_FACE_API_KEY=your_hugging_face_api_key_here
   ```

## Getting Your Hugging Face API Key

1. Go to [Hugging Face](https://huggingface.co/)
2. Sign up or log in to your account
3. Navigate to [Settings > Access Tokens](https://huggingface.co/settings/tokens)
4. Click "New token"
5. Choose "Read" permissions (sufficient for this application)
6. Copy the generated token and paste it in your `.env` file

## Running the Application

### Development Mode
```bash
npm run dev
