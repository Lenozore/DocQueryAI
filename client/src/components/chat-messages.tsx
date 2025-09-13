import { useQuery } from "@tanstack/react-query";
import { ChatSession, Message } from "@shared/schema";
import { Bot, User, Quote, Brain, Lightbulb } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export function ChatMessages() {
  const { data: session } = useQuery<ChatSession>({
    queryKey: ['/api/session'],
  });

  const messages = session?.messages || [];

  const formatTimestamp = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderReferences = (references?: Message['references']) => {
    if (!references || references.length === 0) return null;

    return (
      <div className="mt-4 pt-4 border-t border-border">
        <h4 className="text-xs font-semibold text-foreground mb-2 flex items-center">
          <Quote className="mr-2 text-primary" size={12} />
          References
        </h4>
        {references.map((ref, index) => (
          <div key={index} className={cn(
            "p-3 rounded border-l-4 mb-2 last:mb-0",
            ref.source === 'document' 
              ? "bg-background border-l-primary" 
              : "bg-amber-50 border-l-amber-400"
          )}>
            {ref.source === 'document' ? (
              <>
                <p className="text-xs text-muted-foreground mb-1">
                  From document: {ref.documentName}
                </p>
                <p className="text-xs text-foreground italic">
                  "{ref.text}"
                </p>
              </>
            ) : (
              <p className="text-xs text-amber-700 flex items-center">
                <Brain className="mr-1" size={12} />
                Model's own data - This answer is based on general knowledge, not from your uploaded document.
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <ScrollArea className="flex-1 p-6" data-testid="chat-messages">
      <div className="space-y-6">
        {/* Welcome Message */}
        {messages.length === 0 && (
          <div className="chat-message">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="text-primary-foreground" size={16} />
              </div>
              <div className="flex-1">
                <div className="bg-muted p-4 rounded-lg rounded-tl-none">
                  <p className="text-sm text-foreground">
                    Hello! I'm your document assistant. Upload a document and ask me anything about its content. 
                    I can analyze PDFs, Word documents, and images using OCR.
                  </p>
                </div>
                <p className="text-xs text-muted-foreground mt-2 ml-1">
                  {formatTimestamp(new Date())}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        {messages.map((message) => (
          <div key={message.id} className="chat-message" data-testid={`message-${message.type}`}>
            {message.type === 'user' ? (
              <div className="flex items-start space-x-3 justify-end">
                <div className="flex-1 flex justify-end">
                  <div className="bg-primary p-4 rounded-lg rounded-tr-none max-w-md">
                    <p className="text-sm text-primary-foreground">
                      {message.content}
                    </p>
                  </div>
                </div>
                <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="text-secondary-foreground" size={16} />
                </div>
              </div>
            ) : (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="text-primary-foreground" size={16} />
                </div>
                <div className="flex-1">
                  <div className="bg-muted p-4 rounded-lg rounded-tl-none">
                    <div className="text-sm text-foreground whitespace-pre-wrap">
                      {message.content}
                    </div>
                    {renderReferences(message.references)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 ml-1">
                    {formatTimestamp(message.timestamp)}
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
