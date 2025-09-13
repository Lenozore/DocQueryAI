import { Document, InsertDocument, Message, InsertMessage, ChatSession, InsertChatSession } from "@shared/schema";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

export interface IStorage {
  // Document methods
  getDocuments(): Promise<Document[]>;
  getDocument(id: string): Promise<Document | undefined>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: string): Promise<void>;
  deleteOldDocuments(): Promise<void>;
  
  // Chat session methods
  getCurrentSession(): Promise<ChatSession>;
  addMessage(message: InsertMessage): Promise<Message>;
  clearSession(): Promise<void>;
  setActiveDocument(documentId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private documents: Map<string, Document>;
  private currentSession: ChatSession;
  private uploadsDir: string;

  constructor() {
    this.documents = new Map();
    this.currentSession = {
      id: randomUUID(),
      messages: [],
      createdAt: new Date(),
    };
    this.uploadsDir = path.join(process.cwd(), 'uploads');
    
    // Ensure uploads directory exists
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async getDocuments(): Promise<Document[]> {
    const docs = Array.from(this.documents.values())
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())
      .slice(0, 10);
    return docs;
  }

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      uploadedAt: new Date(),
    };
    
    this.documents.set(id, document);
    
    // Clean up old documents if we have more than 10
    await this.deleteOldDocuments();
    
    return document;
  }

  async deleteDocument(id: string): Promise<void> {
    const document = this.documents.get(id);
    if (document) {
      // Delete file from filesystem
      const filePath = path.join(this.uploadsDir, document.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      
      this.documents.delete(id);
    }
  }

  async deleteOldDocuments(): Promise<void> {
    const docs = Array.from(this.documents.values())
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
    
    if (docs.length > 10) {
      const docsToDelete = docs.slice(10);
      for (const doc of docsToDelete) {
        await this.deleteDocument(doc.id);
      }
    }
  }

  async getCurrentSession(): Promise<ChatSession> {
    return this.currentSession;
  }

  async addMessage(insertMessage: InsertMessage): Promise<Message> {
    const message: Message = {
      ...insertMessage,
      id: randomUUID(),
      timestamp: new Date(),
    };
    
    this.currentSession.messages.push(message);
    return message;
  }

  async clearSession(): Promise<void> {
    this.currentSession = {
      id: randomUUID(),
      messages: [],
      createdAt: new Date(),
      activeDocumentId: this.currentSession.activeDocumentId,
    };
  }

  async setActiveDocument(documentId: string): Promise<void> {
    this.currentSession.activeDocumentId = documentId;
  }

  getUploadsDir(): string {
    return this.uploadsDir;
  }
}

export const storage = new MemStorage();
