import { z } from "zod";

// Document schema
export const documentSchema = z.object({
  id: z.string(),
  filename: z.string(),
  originalName: z.string(),
  fileType: z.enum(['pdf', 'docx', 'image']),
  size: z.number(),
  uploadedAt: z.date(),
  processedContent: z.string().optional(),
});

export const insertDocumentSchema = documentSchema.omit({
  id: true,
  uploadedAt: true,
});

// Message schema
export const messageSchema = z.object({
  id: z.string(),
  type: z.enum(['user', 'assistant']),
  content: z.string(),
  documentId: z.string().optional(),
  references: z.array(z.object({
    source: z.enum(['document', 'model']),
    text: z.string().optional(),
    documentName: z.string().optional(),
  })).optional(),
  timestamp: z.date(),
});

export const insertMessageSchema = messageSchema.omit({
  id: true,
  timestamp: true,
});

// Chat session schema
export const chatSessionSchema = z.object({
  id: z.string(),
  messages: z.array(messageSchema),
  activeDocumentId: z.string().optional(),
  createdAt: z.date(),
});

export const insertChatSessionSchema = chatSessionSchema.omit({
  id: true,
  createdAt: true,
});

// API request/response schemas
export const uploadFileSchema = z.object({
  file: z.any(), // File object
});

export const askQuestionSchema = z.object({
  question: z.string().min(1),
  documentId: z.string().optional(),
});

export const askQuestionResponseSchema = z.object({
  answer: z.string(),
  references: z.array(z.object({
    source: z.enum(['document', 'model']),
    text: z.string().optional(),
    documentName: z.string().optional(),
  })),
});

// Type exports
export type Document = z.infer<typeof documentSchema>;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Message = z.infer<typeof messageSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type ChatSession = z.infer<typeof chatSessionSchema>;
export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type AskQuestionRequest = z.infer<typeof askQuestionSchema>;
export type AskQuestionResponse = z.infer<typeof askQuestionResponseSchema>;
