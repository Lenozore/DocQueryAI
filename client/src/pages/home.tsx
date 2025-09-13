import { FileUpload } from "@/components/file-upload";
import { RecentFiles } from "@/components/recent-files";
import { CurrentDocument } from "@/components/current-document";
import { ChatInterface } from "@/components/chat-interface";
import { Bot } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Bot className="text-primary-foreground" size={16} />
              </div>
              <h1 className="text-xl font-semibold text-foreground">DocChat AI</h1>
            </div>
            <div className="text-sm text-muted-foreground">
              Document Question Answering System
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <FileUpload />
            <RecentFiles />
            <CurrentDocument />
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-2">
            <ChatInterface />
          </div>
        </div>
      </div>
    </div>
  );
}
