import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { uploadFileSchema, askQuestionSchema, askQuestionResponseSchema, insertDocumentSchema, Document as DocumentType } from "@shared/schema";
import path from "path";
import fs from "fs";
import { parsePdf } from "./pdf-processor";
import mammoth from "mammoth";
import Tesseract from "tesseract.js";

// Configure multer for file uploads
const upload = multer({
  dest: storage.getUploadsDir(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png',
      'image/jpg',
      'image/gif',
      'image/webp'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Only PDF, DOCX, and images are allowed.'));
    }
  }
});

// Hugging Face API integration
async function queryHuggingFace(question: string, context?: string): Promise<{ answer: string; references: any[] }> {
  const apiKey = process.env.HUGGING_FACE_API_KEY || process.env.HF_API_KEY || process.env.HUGGINGFACE_API_KEY;
  
  if (!apiKey) {
    throw new Error('Hugging Face API key not found. Please set HUGGING_FACE_API_KEY environment variable.');
  }

  try {
    let answer: string;
    let references: any[] = [];

    if (context) {
      // Use context for RAG-based answering
      const response = await fetch('https://api-inference.huggingface.co/models/deepset/roberta-base-squad2', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: {
            question: question,
            context: context
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Hugging Face API error: ${response.statusText}`);
      }

      const result = await response.json();
      answer = result.answer || "I couldn't find a specific answer in the document.";
      
      if (result.answer && result.score > 0.1) {
        references = [{
          source: 'document',
          text: context.substring(Math.max(0, result.start - 50), Math.min(context.length, result.end + 50)),
          documentName: 'Current Document'
        }];
      }
    } else {
      // Use general knowledge model
      const response = await fetch('https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: question,
          parameters: {
            max_length: 200,
            temperature: 0.7
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Hugging Face API error: ${response.statusText}`);
      }

      const result = await response.json();
      answer = result[0]?.generated_text || "I'm sorry, I couldn't generate an answer.";
      
      references = [{
        source: 'model',
        text: undefined,
        documentName: undefined
      }];
    }

    return { answer, references };
  } catch (error) {
    console.error('Hugging Face API error:', error);
    throw new Error('Failed to get response from AI model. Please try again later.');
  }
}

// File processing functions
async function processFile(filePath: string, mimetype: string): Promise<string> {
  try {
    if (mimetype === 'application/pdf') {
      return await parsePdf(filePath);
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const docxBuffer = fs.readFileSync(filePath);
      const result = await mammoth.extractRawText({ buffer: docxBuffer });
      return result.value;
    } else if (mimetype.startsWith('image/')) {
      const { data: { text } } = await Tesseract.recognize(filePath, 'eng');
      return text;
    }
    
    throw new Error('Unsupported file type');
  } catch (error) {
    console.error('File processing error:', error);
    throw new Error('Failed to process file content');
  }
}

function getFileType(mimetype: string): 'pdf' | 'docx' | 'image' {
  if (mimetype === 'application/pdf') return 'pdf';
  if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return 'docx';
  if (mimetype.startsWith('image/')) return 'image';
  throw new Error('Unsupported file type');
}

export async function registerRoutes(app: Express): Promise<Server> {
  // File upload endpoint
  app.post('/api/upload', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const { originalname, filename, mimetype, size, path: filePath } = req.file;
      
      // Process file content
      const processedContent = await processFile(filePath, mimetype);
      
      const documentData = insertDocumentSchema.parse({
        filename,
        originalName: originalname,
        fileType: getFileType(mimetype),
        size,
        processedContent,
      });

      const document = await storage.createDocument(documentData);
      
      // Set as active document
      await storage.setActiveDocument(document.id);
      
      res.json(document);
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : 'Failed to upload file' 
      });
    }
  });

  // Get recent documents
  app.get('/api/documents', async (req, res) => {
    try {
      const documents = await storage.getDocuments();
      res.json(documents);
    } catch (error) {
      console.error('Get documents error:', error);
      res.status(500).json({ message: 'Failed to get documents' });
    }
  });

  // Set active document
  app.post('/api/documents/:id/activate', async (req, res) => {
    try {
      const { id } = req.params;
      const document = await storage.getDocument(id);
      
      if (!document) {
        return res.status(404).json({ message: 'Document not found' });
      }
      
      await storage.setActiveDocument(id);
      res.json({ message: 'Document activated' });
    } catch (error) {
      console.error('Activate document error:', error);
      res.status(500).json({ message: 'Failed to activate document' });
    }
  });

  // Ask question endpoint
  app.post('/api/ask', async (req, res) => {
    try {
      const { question, documentId } = askQuestionSchema.parse(req.body);
      
      // Add user message to session
      await storage.addMessage({
        type: 'user',
        content: question,
        documentId,
      });
      
      let document: DocumentType | undefined;
      let context: string | undefined;
      
      if (documentId) {
        document = await storage.getDocument(documentId);
        context = document?.processedContent;
      }
      
      // Get AI response
      const { answer, references } = await queryHuggingFace(question, context);
      
      // Add assistant message to session
      const assistantMessage = await storage.addMessage({
        type: 'assistant',
        content: answer,
        documentId,
        references: references.map(ref => ({
          source: ref.source,
          text: ref.text,
          documentName: ref.source === 'document' ? document?.originalName : undefined,
        })),
      });
      
      const response = askQuestionResponseSchema.parse({
        answer,
        references: assistantMessage.references || [],
      });
      
      res.json(response);
    } catch (error) {
      console.error('Ask question error:', error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : 'Failed to process question' 
      });
    }
  });

  // Get current session
  app.get('/api/session', async (req, res) => {
    try {
      const session = await storage.getCurrentSession();
      res.json(session);
    } catch (error) {
      console.error('Get session error:', error);
      res.status(500).json({ message: 'Failed to get session' });
    }
  });

  // Clear session
  app.post('/api/session/clear', async (req, res) => {
    try {
      await storage.clearSession();
      res.json({ message: 'Session cleared' });
    } catch (error) {
      console.error('Clear session error:', error);
      res.status(500).json({ message: 'Failed to clear session' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
