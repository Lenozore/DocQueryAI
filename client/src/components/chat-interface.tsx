import { ChatMessages } from "@/components/chat-messages";
import { ChatInput } from "@/components/chat-input";

export function ChatInterface() {
  return (
    <div className="bg-card rounded-lg border border-border shadow-sm h-[calc(100vh-12rem)] flex flex-col" data-testid="chat-interface">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Ask Questions</h2>
          <div className="text-sm text-muted-foreground">
            Powered by Hugging Face RAG
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-hidden">
        <ChatMessages />
      </div>

      {/* Chat Input */}
      <ChatInput />
    </div>
  );
}
