import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ChatSession, AskQuestionResponse, Document } from "@shared/schema";
import { Send, Lightbulb, FileText } from "lucide-react";

export function ChatInput() {
  const [question, setQuestion] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: session } = useQuery<ChatSession>({
    queryKey: ['/api/session'],
  });

  const { data: documents = [] } = useQuery<Document[]>({
    queryKey: ['/api/documents'],
  });

  const activeDocument = documents.find((doc) => doc.id === session?.activeDocumentId);

  const askQuestionMutation = useMutation({
    mutationFn: async (questionText: string) => {
      const response = await apiRequest('POST', '/api/ask', {
        question: questionText,
        documentId: session?.activeDocumentId,
      });
      return response.json() as Promise<AskQuestionResponse>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/session'] });
      setQuestion("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send question. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!question.trim()) return;
    
    askQuestionMutation.mutate(question.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const isDisabled = askQuestionMutation.isPending || !question.trim();

  return (
    <div className="px-6 py-4 border-t border-border">
      <form onSubmit={handleSubmit} className="flex space-x-4">
        <div className="flex-1">
          <div className="relative">
            <Input
              type="text"
              placeholder="Ask a question about your document..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={askQuestionMutation.isPending}
              className="pr-12"
              data-testid="input-question"
            />
            <Button
              type="submit"
              size="sm"
              disabled={isDisabled}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
              data-testid="button-send"
            >
              <Send size={14} />
            </Button>
          </div>
        </div>
      </form>
      
      <div className="mt-2 text-xs text-muted-foreground flex items-center justify-between">
        <span className="flex items-center">
          <Lightbulb className="mr-1" size={12} />
          Try asking about specific data, summaries, or key insights
        </span>
        {activeDocument && (
          <span className="flex items-center" data-testid="active-document-indicator">
            <FileText className="mr-1" size={12} />
            {activeDocument.originalName} active
          </span>
        )}
      </div>
    </div>
  );
}
