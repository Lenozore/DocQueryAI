import { apiRequest } from "./queryClient";
import { Document, AskQuestionRequest, AskQuestionResponse } from "@shared/schema";

export const api = {
  // Upload file
  uploadFile: async (file: File): Promise<Document> => {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || 'Upload failed');
    }
    
    return response.json();
  },

  // Get documents
  getDocuments: async (): Promise<Document[]> => {
    const response = await apiRequest('GET', '/api/documents');
    return response.json();
  },

  // Activate document
  activateDocument: async (documentId: string): Promise<void> => {
    await apiRequest('POST', `/api/documents/${documentId}/activate`);
  },

  // Ask question
  askQuestion: async (request: AskQuestionRequest): Promise<AskQuestionResponse> => {
    const response = await apiRequest('POST', '/api/ask', request);
    return response.json();
  },

  // Get session
  getSession: async () => {
    const response = await apiRequest('GET', '/api/session');
    return response.json();
  },

  // Clear session
  clearSession: async (): Promise<void> => {
    await apiRequest('POST', '/api/session/clear');
  },
};
