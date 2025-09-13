# DocChat AI - Document Question Answering System

## Overview

DocChat AI is a full-stack MVP prototype for a document question-answering system that allows users to upload documents and ask questions about their content using AI. The application combines React frontend with Node.js backend, integrating Hugging Face's RAG-based models for intelligent document analysis. Users can upload PDF, DOCX, and image files, which are processed using OCR for images, and then interact with the documents through a chat interface that provides contextual answers with source references.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client is built with React and uses a modern component-based architecture with TypeScript. The UI framework leverages Radix UI components with Tailwind CSS for styling, providing a responsive and accessible interface. The application uses React Query (TanStack Query) for server state management and API communication, with Wouter for client-side routing. The frontend is structured with a clear separation between pages, components, hooks, and utilities.

### Backend Architecture
The server follows an Express.js architecture with TypeScript, implementing a RESTful API design. The application uses a modular approach with separate modules for file processing, storage management, and route handling. The backend integrates multiple document processing libraries (pdf-parse for PDFs, mammoth for DOCX files, and Tesseract.js for OCR) and communicates with Hugging Face's API for AI-powered question answering.

### Data Storage Strategy
The system implements a local file-based storage approach without databases, maintaining simplicity for the MVP. Documents are stored in a local uploads directory with automatic cleanup to maintain only the last 10 files. Chat sessions and document metadata are managed in-memory, providing session persistence during application runtime but clearing when the session ends.

### Document Processing Pipeline
The application supports multiple file formats through a unified processing pipeline. PDF files are processed using pdf-parse for text extraction, DOCX files use mammoth for content extraction, and images utilize Tesseract.js for OCR processing. The system handles file validation, size limits, and error management throughout the processing workflow.

### Chat and AI Integration
The chat interface implements a RAG (Retrieval Augmented Generation) approach using Hugging Face models. The system differentiates between document-based answers and model knowledge, providing appropriate source references. Messages are structured with user/assistant types, timestamps, and reference metadata for traceability.

## External Dependencies

### AI Services
- **Hugging Face API**: Primary integration for RAG-based question answering, requiring API key configuration
- **Tesseract.js**: Client-side OCR processing for image text extraction

### Document Processing
- **pdf-parse**: PDF text extraction library
- **mammoth**: Microsoft Word document processing
- **multer**: File upload handling middleware

### Database and ORM
- **Drizzle ORM**: Database toolkit with PostgreSQL dialect configuration
- **@neondatabase/serverless**: Serverless PostgreSQL database driver

### UI Framework
- **Radix UI**: Comprehensive component library for accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Build tool and development server with React plugin
- **TypeScript**: Type safety and development tooling
- **ESBuild**: Fast JavaScript bundler for production builds